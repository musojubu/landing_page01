'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { env } from '@/lib/env';

export async function signInWith(formData: FormData) {
  const provider = formData.get('provider');
  if (provider !== 'kakao' && provider !== 'google') redirect('/login?error=1');
  const nextRaw = String(formData.get('next') || '/dashboard');
  const next = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/dashboard';

  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host');
  const proto = h.get('x-forwarded-proto') || 'https';
  const origin = host ? `${proto}://${host}` : env.siteUrl;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      // 구글은 매번 계정 선택 화면을 보여줍니다.
      queryParams: provider === 'google' ? { prompt: 'select_account' } : undefined,
    },
  });
  if (error || !data.url) redirect('/login?error=1');
  redirect(data.url);
}
