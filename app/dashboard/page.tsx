import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import { createClient, getUser } from '@/lib/supabase/server';
import { isAdmin } from '@/lib/admin';
import { supabaseConfigured } from '@/lib/env';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '내 진단 | SeekAI', robots: { index: false } };

const LABEL: Record<string, string> = { queued: '대기', running: '진단 중', done: '완료', error: '실패' };

export default async function Dashboard() {
  const user = supabaseConfigured() ? await getUser() : null;
  if (!user) redirect('/login?next=/dashboard');
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from('diagnoses')
    .select('id,url,brand,status,score,created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <>
      <SiteHeader />
      <main className="app-main">
        <div className="app-wrap">
          <div className="rp-head">
            <div>
              <h1 className="page-h">내 진단</h1>
              <p className="muted">{user.email ?? user.user_metadata?.name ?? '로그인 계정'}</p>
            </div>
            <div className="rp-actions">
              {isAdmin(user) ? <Link className="btn sec sm" href="/admin">관리자</Link> : null}
              <Link className="btn pri sm" href="/diagnose">새 진단</Link>
            </div>
          </div>
          {rows && rows.length ? (
            <div className="card">
              <table className="tbl">
                <thead><tr><th>브랜드</th><th>웹사이트</th><th>점수</th><th>상태</th><th>진단일</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td><Link href={`/report/${r.id}`}>{r.brand}</Link></td>
                      <td className="ellip">{r.url}</td>
                      <td>{r.score ?? '-'}</td>
                      <td>{LABEL[r.status] ?? r.status}</td>
                      <td>{new Date(r.created_at).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card center">
              <p className="muted">아직 진단 기록이 없습니다.</p>
              <Link className="btn pri" href="/diagnose">첫 진단 시작하기</Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
