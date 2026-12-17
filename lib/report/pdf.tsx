import 'server-only';
import path from 'node:path';
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import type { DiagnosisResult } from '@/lib/diagnose/types';

const fontDir = path.join(process.cwd(), 'node_modules/pretendard/dist/public/static/alternative');
Font.register({
  family: 'Pretendard',
  fonts: [
    { src: path.join(fontDir, 'Pretendard-Regular.ttf'), fontWeight: 400 },
    { src: path.join(fontDir, 'Pretendard-Bold.ttf'), fontWeight: 700 },
  ],
});
// 한글 단어가 하이픈으로 잘리지 않게 합니다.
Font.registerHyphenationCallback((word) => [word]);

const C = { navy: '#0F172A', blue: '#2563EB', green: '#10B981', muted: '#475569', line: '#E2E8F0', alt: '#F8FAFC', red: '#DC2626', amber: '#D97706' };
const s = StyleSheet.create({
  page: { fontFamily: 'Pretendard', fontSize: 10, color: C.navy, padding: 40, lineHeight: 1.55 },
  brand: { fontSize: 16, fontWeight: 700 },
  h1: { fontSize: 20, fontWeight: 700, marginTop: 18, marginBottom: 4, lineHeight: 1.35 },
  h2: { fontSize: 13, fontWeight: 700, marginTop: 22, marginBottom: 8 },
  muted: { color: C.muted },
  box: { borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 12, backgroundColor: C.alt },
  row: { flexDirection: 'row' },
  scoreBig: { fontSize: 40, fontWeight: 700, color: C.blue },
  cell: { flexGrow: 1, flexBasis: 0, marginRight: 8 },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.line, marginTop: 4 },
  check: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 6 },
  badge: { alignSelf: 'flex-start', width: 34, fontSize: 8, fontWeight: 700, textAlign: 'center', borderRadius: 4, paddingVertical: 2, color: '#fff', marginRight: 8 },
  footer: { position: 'absolute', bottom: 22, left: 40, right: 40, fontSize: 8, color: C.muted, flexDirection: 'row', justifyContent: 'space-between' },
});

const STATUS = { pass: { t: '양호', c: C.green }, warn: { t: '보완', c: C.amber }, fail: { t: '미흡', c: C.red } } as const;

export interface ReportRow {
  id: string;
  url: string;
  brand: string;
  industry?: string | null;
  keywords?: string[] | null;
  created_at: string;
  result: DiagnosisResult;
}

function ReportDoc({ row }: { row: ReportRow }) {
  const r = row.result;
  const date = new Date(r.fetchedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' });
  return (
    <Document title={`SeekAI AI 검색 노출 진단 - ${row.brand}`} author="SeekAI" language="ko">
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>
          Seek<Text style={{ color: C.blue }}>AI</Text> <Text style={[s.muted, { fontSize: 9, fontWeight: 400 }]}>AI Search Optimization (AEO · GEO)</Text>
        </Text>
        <Text style={s.h1}>{row.brand} AI 검색 노출 진단 보고서</Text>
        <Text style={s.muted}>{r.finalUrl} · {date} 기준</Text>

        <View style={[s.box, s.row, { marginTop: 16, alignItems: 'center' }]}>
          <View style={{ width: 140 }}>
            <Text style={s.muted}>종합 점수</Text>
            <Text style={s.scoreBig}>{r.score}<Text style={{ fontSize: 12, color: C.muted }}> / 100</Text></Text>
          </View>
          <View style={{ flexGrow: 1 }}>
            <Text>기술 준비도 {r.techScore}점{r.aiScore !== null ? ` · AI 답변 노출 ${r.aiScore}점` : ''}</Text>
            <Text style={[s.muted, { marginTop: 4 }]}>
              {r.aiScore !== null ? '종합 점수 = 기술 준비도 60% + AI 답변 노출 40%' : 'AI 답변 노출 점검이 꺼져 있어 기술 준비도로만 계산했습니다.'}
            </Text>
          </View>
        </View>

        <View style={[s.row, { marginTop: 12 }]}>
          {r.categories.map((c) => (
            <View key={c.id} style={[s.cell, s.box]}>
              <Text style={s.muted}>{c.label}</Text>
              <Text style={{ fontSize: 14, fontWeight: 700 }}>{c.points} / {c.max}</Text>
              <View style={s.bar}><View style={{ height: 6, borderRadius: 3, backgroundColor: C.blue, width: `${Math.round((c.points / c.max) * 100)}%` }} /></View>
            </View>
          ))}
        </View>

        <Text style={s.h2}>우선 개선 과제</Text>
        {r.priorities.length ? r.priorities.map((p, i) => (
          <View key={i} style={[s.row, { marginBottom: 6 }]} wrap={false}>
            <Text style={{ width: 16, fontWeight: 700, color: C.blue }}>{i + 1}</Text>
            <View style={{ flexGrow: 1, flexBasis: 0 }}>
              <Text style={{ fontWeight: 700 }}>{p.label}</Text>
              <Text style={s.muted}>{p.fix}</Text>
            </View>
          </View>
        )) : <Text style={s.muted}>큰 문제 없이 잘 갖춰져 있습니다.</Text>}

        <Text style={s.h2}>AI 답변 속 브랜드 노출</Text>
        {r.ai.answers.length === 0 ? (
          <Text style={s.muted}>AI 답변 점검이 설정되지 않았습니다.</Text>
        ) : (
          <>
            <Text style={[s.muted, { marginBottom: 6 }]}>
              {r.ai.providers.join(', ')}에 같은 질문을 보내 답변에 브랜드가 나오는지 확인했습니다. 언급률 {r.ai.mentionRate ?? '-'}%.
            </Text>
            {r.ai.answers.map((a, i) => (
              <View key={i} style={s.check} wrap={false}>
                <Text style={[s.badge, { backgroundColor: a.error ? C.muted : a.mentioned ? C.green : C.red }]}>{a.error ? '오류' : a.mentioned ? '언급' : '없음'}</Text>
                <View style={{ flexGrow: 1, flexBasis: 0 }}>
                  <Text style={{ fontWeight: 700 }}>{a.provider} · {a.kind === 'awareness' ? '브랜드 인지' : '추천 질문'}{a.rank ? ` · ${a.rank}번째 추천` : ''}</Text>
                  <Text style={s.muted}>Q. {a.question}</Text>
                  {a.excerpt ? <Text style={{ fontSize: 8.5, marginTop: 2 }}>{a.excerpt.slice(0, 320)}{a.excerpt.length > 320 ? '…' : ''}</Text> : null}
                </View>
              </View>
            ))}
          </>
        )}

        <Text style={s.h2} break>세부 점검 결과</Text>
        {r.checks.map((c) => (
          <View key={c.id} style={s.check} wrap={false}>
            <Text style={[s.badge, { backgroundColor: STATUS[c.status].c }]}>{STATUS[c.status].t}</Text>
            <View style={{ flexGrow: 1, flexBasis: 0 }}>
              <Text style={{ fontWeight: 700 }}>{c.label} <Text style={[s.muted, { fontWeight: 400 }]}>({c.points}/{c.max})</Text></Text>
              <Text style={s.muted}>{c.detail}</Text>
              {c.status !== 'pass' && c.fix ? <Text style={{ color: C.blue, fontSize: 9 }}>→ {c.fix}</Text> : null}
            </View>
          </View>
        ))}

        <View style={[s.box, { marginTop: 18 }]} wrap={false}>
          <Text style={{ fontWeight: 700 }}>정밀 진단이 필요하신가요?</Text>
          <Text style={s.muted}>
            이 보고서는 자동 점검 결과입니다. AI 답변은 질문·시점·지역에 따라 달라질 수 있습니다. 경쟁사 비교, 업종별 질문 세트, 월간 추천 점유율 추적은 SeekAI 전문가 진단으로 받아보세요. contact@seekai.kr · seekai.kr
          </Text>
        </View>

        <View style={s.footer} fixed>
          <Text>SeekAI · Be the Answer AI Seeks.</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function renderReportPdf(row: ReportRow): Promise<Buffer> {
  return renderToBuffer(<ReportDoc row={row} />);
}
