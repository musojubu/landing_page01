import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // 로그인 상태가 필요한 경로에서만 세션을 갱신합니다. 랜딩페이지와 정적 파일은 건드리지 않습니다.
  matcher: ['/dashboard/:path*', '/diagnose/:path*', '/report/:path*', '/admin/:path*', '/login', '/api/:path*'],
};
