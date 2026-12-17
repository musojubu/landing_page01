import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import { getUser } from '@/lib/supabase/server';
import { supabaseConfigured } from '@/lib/env';
import { signInWith } from './actions';

export const metadata: Metadata = { title: '로그인 | SeekAI', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next = '/dashboard', error } = await searchParams;
  if (supabaseConfigured() && (await getUser())) redirect(next.startsWith('/') ? next : '/dashboard');

  return (
    <>
      <SiteHeader />
      <main className="app-main">
        <div className="app-wrap narrow">
          <div className="card center">
            <h1>3초 만에 시작하는 무료 AI 노출 진단</h1>
            <p className="muted">로그인하면 웹사이트 자동 진단을 바로 실행하고, 결과 보고서(PDF)를 메일로 받아볼 수 있습니다. 진단 기록은 내 진단에 저장됩니다.</p>
            {error ? <p className="alert">로그인에 실패했습니다. 다시 시도해 주세요.</p> : null}
            {!supabaseConfigured() ? <p className="alert">로그인 설정이 아직 연결되지 않았습니다. (관리자: Supabase 환경변수를 설정하세요)</p> : null}
            <form action={signInWith} className="oauth">
              <input type="hidden" name="next" value={next} />
              <button className="oauth-btn kakao" name="provider" value="kakao" type="submit">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#000" d="M12 3C6.48 3 2 6.47 2 10.75c0 2.76 1.86 5.18 4.66 6.55-.2.73-.74 2.67-.85 3.08-.13.51.19.5.39.37.16-.11 2.54-1.72 3.57-2.42.73.11 1.47.16 2.23.16 5.52 0 10-3.47 10-7.75S17.52 3 12 3z" /></svg>
                카카오로 계속하기
              </button>
              <button className="oauth-btn google" name="provider" value="google" type="submit">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.86c2.26-2.08 3.58-5.15 3.58-8.81z" /><path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.92l-3.86-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.28v3.1A12 12 0 0 0 12 24z" /><path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.28a12 12 0 0 0 0 10.76l3.99-3.1z" /><path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.42-3.42A11.95 11.95 0 0 0 12 0 12 12 0 0 0 1.28 6.62l3.99 3.1C6.22 6.88 8.87 4.77 12 4.77z" /></svg>
                Google로 계속하기
              </button>
            </form>
            <p className="tiny muted">계속하면 <a href="/terms.html">서비스 약관</a>과 <a href="/privacy.html">개인정보처리방침</a>에 동의하는 것으로 봅니다.</p>
          </div>
        </div>
      </main>
    </>
  );
}
