import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import ReportPoller from './ReportPoller';
import { createClient, getUser } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdmin } from '@/lib/admin';
import type { DiagnosisResult } from '@/lib/diagnose/types';

export const metadata: Metadata = { title: 'AI 노출 진단 보고서 | SeekAI', robots: { index: false } };

const STATUS = { pass: '양호', warn: '보완', fail: '미흡' } as const;

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/report/${id}`)}`);

  const db = isAdmin(user) ? createAdminClient() : await createClient();
  const { data: row } = await db.from('diagnoses').select('*').eq('id', id).maybeSingle();
  if (!row) notFound();

  if (row.status === 'queued' || row.status === 'running') {
    return (
      <>
        <SiteHeader />
        <main className="app-main"><div className="app-wrap narrow"><ReportPoller id={id} brand={row.brand} url={row.url} /></div></main>
      </>
    );
  }

  if (row.status === 'error' || !row.result) {
    return (
      <>
        <SiteHeader />
        <main className="app-main">
          <div className="app-wrap narrow">
            <div className="card center">
              <h1>진단을 완료하지 못했습니다</h1>
              <p className="muted">{row.error || '사이트에 접속하지 못했습니다.'}</p>
              <p className="muted">{row.url}</p>
              <Link className="btn pri" href={`/diagnose?url=${encodeURIComponent(row.url)}`}>다시 진단하기</Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  const r = row.result as DiagnosisResult;
  const date = new Date(r.fetchedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' });

  return (
    <>
      <SiteHeader />
      <main className="app-main">
        <div className="app-wrap">
          <div className="rp-head">
            <div>
              <p className="eyebrow">AI 검색 노출 진단 보고서</p>
              <h1 className="page-h">{row.brand}</h1>
              <p className="muted">{r.finalUrl} · {date} 기준</p>
            </div>
            <div className="rp-actions">
              <a className="btn sec sm" href={`/api/report/${id}/pdf`} target="_blank" rel="noopener">PDF 보고서</a>
              <Link className="btn pri sm" href="/#contact">전문가 정밀 진단 신청</Link>
            </div>
          </div>
          {row.email_sent_at ? <p className="note-ok">보고서 PDF를 {row.email_to}로 보냈습니다.</p> : null}

          <section className="rp-score">
            <div className="card total">
              <span className="muted">종합 점수</span>
              <b>{r.score}</b><span className="muted">/ 100</span>
              <p className="tiny muted">{r.aiScore !== null ? `기술 준비도 ${r.techScore}점 × 60% + AI 답변 노출 ${r.aiScore}점 × 40%` : `기술 준비도 ${r.techScore}점 (AI 답변 점검 미사용)`}</p>
            </div>
            {r.categories.map((c) => (
              <div className="card" key={c.id}>
                <span className="muted">{c.label}</span>
                <b className="mid">{c.points}<small> / {c.max}</small></b>
                <div className="m-t"><div className="m-f" style={{ width: `${Math.round((c.points / c.max) * 100)}%` }} /></div>
              </div>
            ))}
            {r.ai.mentionRate !== null ? (
              <div className="card">
                <span className="muted">AI 답변 언급률</span>
                <b className="mid">{r.ai.mentionRate}<small>%</small></b>
                <div className="m-t"><div className="m-f" style={{ width: `${r.ai.mentionRate}%` }} /></div>
              </div>
            ) : null}
          </section>

          <section className="card">
            <h2>우선 개선 과제</h2>
            {r.priorities.length ? (
              <ol className="prio">
                {r.priorities.map((p, i) => <li key={i}><b>{p.label}</b><span>{p.fix}</span></li>)}
              </ol>
            ) : <p className="muted">큰 문제 없이 잘 갖춰져 있습니다.</p>}
          </section>

          <section className="card">
            <h2>AI 답변 속 브랜드 노출</h2>
            {r.ai.answers.length === 0 ? (
              <p className="muted">AI 답변 점검이 설정되지 않았습니다.</p>
            ) : (
              <div className="answers">
                {r.ai.answers.map((a, i) => (
                  <details key={i} className={`ans ${a.error ? 'err' : a.mentioned ? 'yes' : 'no'}`}>
                    <summary>
                      <span className="pill">{a.error ? '오류' : a.mentioned ? '언급됨' : '언급 없음'}</span>
                      <b>{a.provider}</b> · {a.kind === 'awareness' ? '브랜드 인지' : '추천 질문'}{a.rank ? ` · ${a.rank}번째 추천` : ''}
                    </summary>
                    <p className="q">Q. {a.question}</p>
                    <p className="a">{a.error ? `요청 실패: ${a.error}` : a.excerpt}</p>
                  </details>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2>세부 점검 결과</h2>
            <ul className="checks">
              {r.checks.map((c) => (
                <li key={c.id} className={c.status}>
                  <span className="pill">{STATUS[c.status]}</span>
                  <div>
                    <b>{c.label}</b> <small className="muted">{c.points}/{c.max}</small>
                    <p className="muted">{c.detail}</p>
                    {c.status !== 'pass' && c.fix ? <p className="fix">→ {c.fix}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <p className="tiny muted">자동 점검 결과입니다. AI 답변은 질문·시점·지역에 따라 달라질 수 있습니다.</p>
        </div>
      </main>
    </>
  );
}
