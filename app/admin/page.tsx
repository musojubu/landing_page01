import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import { getUser } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdmin } from '@/lib/admin';
import { supabaseConfigured } from '@/lib/env';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '관리자 | SeekAI', robots: { index: false } };

const fmt = (d: string) => new Date(d).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'short' });

/** ADMIN_EMAILS에 등록된 계정만 볼 수 있는 신청서·진단 목록. */
export default async function AdminPage() {
  const user = supabaseConfigured() ? await getUser() : null;
  if (!user) redirect('/login?next=/admin');
  if (!isAdmin(user)) notFound();

  const db = createAdminClient();
  const [{ data: apps }, { data: diags }] = await Promise.all([
    db.from('applications').select('*').order('created_at', { ascending: false }).limit(100),
    db.from('diagnoses').select('id,brand,url,score,status,email_to,created_at').order('created_at', { ascending: false }).limit(100),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="app-main">
        <div className="app-wrap">
          <h1 className="page-h">관리자</h1>
          <section className="card">
            <h2>상담 신청 ({apps?.length ?? 0})</h2>
            <table className="tbl">
              <thead><tr><th>접수</th><th>회사</th><th>웹사이트</th><th>업종</th><th>이메일</th><th>문의</th></tr></thead>
              <tbody>
                {(apps ?? []).map((a) => (
                  <tr key={a.id}>
                    <td>{fmt(a.created_at)}</td><td>{a.company}</td><td className="ellip">{a.website}</td><td>{a.industry}</td>
                    <td><a href={`mailto:${a.email}`}>{a.email}</a></td><td className="pre">{a.memo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="card">
            <h2>최근 자동 진단 ({diags?.length ?? 0})</h2>
            <table className="tbl">
              <thead><tr><th>일시</th><th>브랜드</th><th>웹사이트</th><th>점수</th><th>상태</th><th>이메일</th></tr></thead>
              <tbody>
                {(diags ?? []).map((d) => (
                  <tr key={d.id}>
                    <td>{fmt(d.created_at)}</td><td><Link href={`/report/${d.id}`}>{d.brand}</Link></td><td className="ellip">{d.url}</td>
                    <td>{d.score ?? '-'}</td><td>{d.status}</td><td>{d.email_to ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </main>
    </>
  );
}
