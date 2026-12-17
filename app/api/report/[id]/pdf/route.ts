import { createClient } from '@/lib/supabase/server';
import { renderReportPdf } from '@/lib/report/pdf';

export const maxDuration = 60;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('diagnoses').select('*').eq('id', id).maybeSingle();
  if (!data || data.status !== 'done' || !data.result) return new Response('보고서를 찾을 수 없습니다.', { status: 404 });
  const pdf = await renderReportPdf(data);
  return new Response(new Uint8Array(pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(`SeekAI-AI진단-${data.brand}.pdf`)}`,
      'cache-control': 'private, no-store',
    },
  });
}
