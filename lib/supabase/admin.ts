import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';

/** 서버 전용 관리자 클라이언트 (RLS 우회). 진단 결과 저장, 신청서 저장에만 씁니다. 절대 브라우저로 보내지 마세요. */
export function createAdminClient() {
  if (!env.supabaseUrl || !env.supabaseSecretKey) {
    throw new Error('SUPABASE_SECRET_KEY가 설정되지 않았습니다.');
  }
  return createClient(env.supabaseUrl, env.supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
