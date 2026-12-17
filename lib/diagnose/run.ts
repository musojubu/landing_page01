import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import { runTechnicalChecks } from './technical';
import { enabledProviders, runAiChecks, scoreAi } from './ai';
import { CATEGORY_LABEL, type Category, type DiagnosisResult } from './types';
import { renderReportPdf } from '@/lib/report/pdf';
import { sendReportEmail } from '@/lib/mail';

export async function buildResult(input: { url: string; brand: string; industry?: string | null; keywords: string[] }): Promise<DiagnosisResult> {
  const tech = await runTechnicalChecks(input.url);
  const domain = new URL(tech.finalUrl).hostname;
  const answers = await runAiChecks({ brand: input.brand, domain, industry: input.industry, keywords: input.keywords });

  const cats = (Object.keys(CATEGORY_LABEL) as Category[]).map((id) => {
    const cs = tech.checks.filter((c) => c.category === id);
    return { id, label: CATEGORY_LABEL[id], points: cs.reduce((a, c) => a + c.points, 0), max: cs.reduce((a, c) => a + c.max, 0) };
  });
  const techScore = Math.round((cats.reduce((a, c) => a + c.points, 0) / cats.reduce((a, c) => a + c.max, 0)) * 100);
  const aiScore = scoreAi(answers);
  const score = aiScore === null ? techScore : Math.round(techScore * 0.6 + aiScore * 0.4);
  const valid = answers.filter((a) => !a.error);

  const priorities = tech.checks
    .filter((c) => c.status !== 'pass' && c.fix)
    .map((c) => ({ label: c.label, fix: c.fix!, lost: c.max - c.points }))
    .sort((a, b) => b.lost - a.lost)
    .slice(0, 5);
  if (aiScore !== null && aiScore < 50) {
    priorities.unshift({
      label: 'AI 답변 속 브랜드 언급',
      fix: '외부 매체·커뮤니티·리뷰 등 AI가 인용하는 신뢰 출처에 브랜드 언급을 늘리고, 고객이 실제로 묻는 질문에 답하는 FAQ·가이드 콘텐츠를 발행하세요.',
      lost: 100 - aiScore,
    });
  }

  return {
    finalUrl: tech.finalUrl,
    fetchedAt: new Date().toISOString(),
    responseMs: tech.responseMs,
    techScore,
    aiScore,
    score,
    categories: cats,
    checks: tech.checks,
    ai: {
      providers: [...new Set(answers.map((a) => a.provider))],
      answers,
      mentionRate: valid.length ? Math.round((valid.filter((a) => a.mentioned).length / valid.length) * 100) : null,
    },
    priorities: priorities.slice(0, 5),
  };
}

/** 진단 1건을 끝까지 실행합니다: 점검 → 저장 → PDF → 메일. 실패해도 상태를 기록합니다. */
export async function runDiagnosis(id: string) {
  const db = createAdminClient();
  const { data: row, error } = await db.from('diagnoses').select('*').eq('id', id).single();
  if (error || !row) throw new Error('진단을 찾을 수 없습니다.');

  await db.from('diagnoses').update({ status: 'running' }).eq('id', id);
  try {
    const result = await buildResult({ url: row.url, brand: row.brand, industry: row.industry, keywords: row.keywords ?? [] });
    await db
      .from('diagnoses')
      .update({ status: 'done', result, score: result.score, tech_score: result.techScore, ai_score: result.aiScore, finished_at: new Date().toISOString() })
      .eq('id', id);

    if (row.email_to) {
      try {
        const pdf = await renderReportPdf({ ...row, result });
        await sendReportEmail({ to: row.email_to, id, brand: row.brand, url: result.finalUrl, score: result.score, pdf });
        await db.from('diagnoses').update({ email_sent_at: new Date().toISOString() }).eq('id', id);
      } catch (e) {
        console.error('[diagnosis] report mail failed', id, e);
      }
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : '알 수 없는 오류';
    await db.from('diagnoses').update({ status: 'error', error: message.slice(0, 500), finished_at: new Date().toISOString() }).eq('id', id);
  }
}

export { enabledProviders };
