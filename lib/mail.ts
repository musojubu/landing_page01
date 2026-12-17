import 'server-only';
import { Resend } from 'resend';
import { env } from '@/lib/env';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function client() {
  if (!env.resendApiKey) return null;
  return new Resend(env.resendApiKey);
}

function layout(body: string) {
  return `<!doctype html><html lang="ko"><body style="margin:0;background:#F8FAFC;font-family:Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#0F172A">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<div style="font-size:22px;font-weight:800;letter-spacing:-.02em">Seek<span style="color:#2563EB">AI</span></div>
<div style="margin-top:20px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:28px">${body}</div>
<p style="font-size:12px;color:#64748B;margin-top:20px">SeekAI(시크에이아이) · AEO·GEO AI 검색 최적화 · <a href="mailto:contact@seekai.kr" style="color:#64748B">contact@seekai.kr</a></p>
</div></body></html>`;
}

export async function sendReportEmail(o: { to: string; id: string; brand: string; url: string; score: number; pdf: Buffer }) {
  const resend = client();
  if (!resend) {
    console.warn('[mail] RESEND_API_KEY가 없어 보고서 메일을 보내지 않았습니다.');
    return;
  }
  const link = `${env.siteUrl}/report/${o.id}`;
  const { error } = await resend.emails.send({
    from: env.mailFrom,
    to: o.to,
    replyTo: env.adminEmails[0],
    subject: `[SeekAI] ${o.brand} AI 검색 노출 진단 결과 (${o.score}점)`,
    html: layout(`<h1 style="font-size:20px;margin:0 0 12px">${esc(o.brand)} AI 검색 노출 진단이 끝났습니다</h1>
<p style="color:#475569;line-height:1.7;margin:0 0 20px">${esc(o.url)} 의 AI 크롤링 준비도, 구조화 데이터, 실제 AI 답변 속 브랜드 언급 여부를 점검했습니다. 자세한 내용은 첨부한 PDF 보고서를 확인해 주세요.</p>
<div style="font-size:44px;font-weight:800;color:#2563EB">${o.score}<span style="font-size:18px;color:#64748B"> / 100점</span></div>
<p style="margin:24px 0 0"><a href="${link}" style="display:inline-block;background:#2563EB;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:700">웹에서 보고서 보기</a></p>
<p style="color:#475569;line-height:1.7;margin:24px 0 0">개선 우선순위와 경쟁사 비교가 필요하시면 이 메일에 회신해 주세요. 전문가가 정밀 진단을 도와드립니다.</p>`),
    attachments: [{ filename: `SeekAI-AI진단-${o.brand.replace(/[^\p{L}\p{N}_-]+/gu, '_')}.pdf`, content: o.pdf }],
  });
  if (error) throw new Error(error.message);
}

/** 관리자 알림 + 신청자 접수 확인 메일. 메일 설정이 없으면 false를 돌려줍니다. */
export async function sendApplicationEmails(a: { company: string; website: string; industry: string; email: string; memo?: string | null }): Promise<boolean> {
  const resend = client();
  if (!resend) {
    console.warn('[mail] RESEND_API_KEY가 없어 신청 알림 메일을 보내지 않았습니다.');
    return false;
  }
  const rows = [
    ['회사명', a.company],
    ['웹사이트', a.website],
    ['업종', a.industry],
    ['이메일', a.email],
    ['문의 내용', a.memo || '-'],
  ]
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#64748B;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('');

  await Promise.all([
    resend.emails.send({
      from: env.mailFrom,
      to: env.adminEmails,
      replyTo: a.email,
      subject: `[SeekAI 신청] ${a.company} 무료 진단 신청`,
      html: layout(`<h1 style="font-size:18px;margin:0 0 12px">새 무료 진단 신청이 들어왔습니다</h1><table style="font-size:14px;border-collapse:collapse">${rows}</table>
<p style="margin-top:16px"><a href="${env.siteUrl}/admin" style="color:#2563EB">관리자 화면에서 보기</a></p>`),
    }),
    resend.emails.send({
      from: env.mailFrom,
      to: a.email,
      replyTo: env.adminEmails[0],
      subject: `[SeekAI] ${a.company} 무료 AI 노출 진단 신청이 접수되었습니다`,
      html: layout(`<h1 style="font-size:18px;margin:0 0 12px">신청이 접수되었습니다</h1>
<p style="color:#475569;line-height:1.7">${esc(a.company)}(${esc(a.website)})의 AI 검색 노출 진단 신청을 받았습니다. 영업일 기준 24시간 이내에 담당자가 간이 진단 리포트와 함께 회신드립니다.</p>
<p style="color:#475569;line-height:1.7">지금 바로 결과를 보고 싶으시면 <a href="${env.siteUrl}/diagnose?url=${encodeURIComponent(a.website)}" style="color:#2563EB">자동 진단</a>을 이용해 보세요.</p>`),
    }),
  ]).then((rs) => {
    rs.forEach((r) => r.error && console.error('[mail] application mail error', r.error));
    if (rs[0].error) throw new Error(rs[0].error.message);
  });
  return true;
}
