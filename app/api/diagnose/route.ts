import { NextResponse, after } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { diagnoseSchema } from '@/lib/validate';
import { normalizeUrl, FetchBlockedError } from '@/lib/diagnose/safe-fetch';
import { runDiagnosis } from '@/lib/diagnose/run';
import { env, supabaseConfigured } from '@/lib/env';

// 진단은 사이트 점검 + AI 질문으로 1~2분 걸립니다. 응답을 먼저 보내고 after()로 이어서 실행합니다.
export const maxDuration = 300;

export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: '서버 설정(Supabase)이 아직 되어 있지 않습니다.' }, { status: 503 });
  const user = await getUser();
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });

  const parsed = diagnoseSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' }, { status: 400 });
  const input = parsed.data;

  let url: string;
  try {
    url = normalizeUrl(input.url).toString();
  } catch (e) {
    return NextResponse.json({ error: e instanceof FetchBlockedError ? e.message : '올바른 웹사이트 주소를 입력해 주세요.' }, { status: 400 });
  }

  const db = createAdminClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await db.from('diagnoses').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since);
  if ((count ?? 0) >= env.dailyLimit) {
    return NextResponse.json({ error: `자동 진단은 하루 ${env.dailyLimit}회까지 가능합니다. 내일 다시 시도하거나 상담을 신청해 주세요.` }, { status: 429 });
  }

  const { data, error } = await db
    .from('diagnoses')
    .insert({
      user_id: user.id,
      url,
      brand: input.brand,
      industry: input.industry || null,
      keywords: input.keywords,
      email_to: input.sendEmail ? user.email ?? null : null,
    })
    .select('id')
    .single();
  if (error || !data) return NextResponse.json({ error: '진단을 시작하지 못했습니다.' }, { status: 500 });

  after(() => runDiagnosis(data.id));
  return NextResponse.json({ id: data.id });
}
