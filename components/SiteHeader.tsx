import Link from 'next/link';
import { getUser } from '@/lib/supabase/server';
import { supabaseConfigured } from '@/lib/env';

export function Logo() {
  return (
    <Link className="app-logo" href="/" aria-label="SeekAI 홈">
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
        <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2563EB" /><stop offset="1" stopColor="#10B981" /></linearGradient></defs>
        <circle cx="27" cy="29" r="19" fill="none" stroke="url(#lg)" strokeWidth="6.5" strokeDasharray="92 27.4" transform="rotate(-8 27 29)" strokeLinecap="round" />
        <path d="M41.5 43.5l12 12" stroke="#10B981" strokeWidth="8" strokeLinecap="round" />
        <path d="M47 2q1.7 8.3 10 10q-8.3 1.7-10 10q-1.7-8.3-10-10q8.3-1.7 10-10z" fill="url(#lg)" />
      </svg>
      <span>Seek<b>AI</b></span>
    </Link>
  );
}

export default async function SiteHeader() {
  const user = supabaseConfigured() ? await getUser() : null;
  return (
    <header className="app-hd">
      <div className="app-wrap app-hd-in">
        <Logo />
        <nav>
          {user ? (
            <>
              <Link href="/diagnose">새 진단</Link>
              <Link href="/dashboard">내 진단</Link>
              <form action="/auth/signout" method="post"><button type="submit" className="linklike">로그아웃</button></form>
            </>
          ) : (
            <Link className="btn pri sm" href="/login">로그인</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
