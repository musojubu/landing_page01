import type { Metadata, Viewport } from 'next';
import './landing.css';
import './app.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://seekai.kr'),
  title: 'SeekAI(시크에이아이) | AEO·GEO AI 검색 최적화 마케팅 에이전시',
  description:
    'SeekAI(시크에이아이)는 ChatGPT, Perplexity, Gemini, 네이버·구글 AI 브리핑 답변에 브랜드가 먼저 인용·추천되도록 돕는 AEO·GEO(AI 검색 최적화) 전문 마케팅 에이전시입니다. 무료 AI 노출 간이 진단을 신청하세요.',
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = { themeColor: '#0F172A', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
