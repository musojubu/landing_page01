import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/** 카카오·구글 로그인 후 돌아오는 주소. 인증 코드를 세션으로 바꾸고 원래 가려던 곳으로 보냅니다. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/dashboard';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
  }
  return NextResponse.redirect(`${origin}/login?error=1`);
}
