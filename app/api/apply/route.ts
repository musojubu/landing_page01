import { NextResponse } from 'next/server';
import { applySchema } from '@/lib/validate';
import { createAdminClient } from '@/lib/supabase/admin';
import { getUser } from '@/lib/supabase/server';
import { sendApplicationEmails } from '@/lib/mail';
import { env, supabaseConfigured } from '@/lib/env';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: '입력값을 확인해 주세요.' }, { status: 400 });
  const a = parsed.data;
  if (a.hp) return NextResponse.json({ ok: true }); // 봇: 조용히 무시

  let saved = false;
  if (supabaseConfigured() && env.supabaseSecretKey) {
    const user = await getUser().catch(() => null);
    const { error } = await createAdminClient()
      .from('applications')
      .insert({ company: a.company, website: a.website, industry: a.industry, email: a.email, memo: a.memo || null, user_id: user?.id ?? null });
    if (error) console.error('[apply] insert failed', error);
    else saved = true;
  }

  let mailed = false;
  try {
    mailed = await sendApplicationEmails(a);
  } catch (e) {
    console.error('[apply] mail failed', e);
  }
  // 저장도 알림도 못 했으면 신청자에게 실패를 알려 다른 경로(이메일)로 문의하게 합니다.
  if (!saved && !mailed) return NextResponse.json({ error: '접수에 실패했습니다.' }, { status: 503 });
  return NextResponse.json({ ok: true });
}
