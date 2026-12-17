import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import DiagnoseForm from './DiagnoseForm';
import { getUser } from '@/lib/supabase/server';
import { env, supabaseConfigured } from '@/lib/env';
import { enabledProviders } from '@/lib/diagnose/ai';

export const metadata: Metadata = { title: '무료 AI 노출 자동 진단 | SeekAI', robots: { index: false } };

export default async function DiagnosePage({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url = '' } = await searchParams;
  const user = supabaseConfigured() ? await getUser() : null;
  if (!user) redirect(`/login?next=${encodeURIComponent(`/diagnose${url ? `?url=${encodeURIComponent(url)}` : ''}`)}`);
  const providers = enabledProviders();

  return (
    <>
      <SiteHeader />
      <main className="app-main">
        <div className="app-wrap narrow">
          <h1 className="page-h">무료 AI 노출 자동 진단</h1>
          <p className="muted">
            웹사이트를 AI 크롤러처럼 읽어 18개 항목을 점검하고
            {providers.length ? `, ${providers.join('·')}에 실제로 질문해 우리 브랜드가 답변에 나오는지 확인합니다.` : '합니다.'} 1~2분 정도 걸립니다.
          </p>
          <DiagnoseForm defaultUrl={url} email={user.email ?? ''} dailyLimit={env.dailyLimit} />
        </div>
      </main>
    </>
  );
}
