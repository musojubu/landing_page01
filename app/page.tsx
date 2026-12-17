import type { Metadata } from 'next';
import LandingMarkup from './_landing/LandingMarkup';
import LandingClient from './_landing/LandingClient';
import { JSON_LD } from './_landing/json-ld';

export const metadata: Metadata = {
  alternates: { canonical: 'https://seekai.kr/' },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: {
    type: 'website',
    siteName: 'SeekAI',
    locale: 'ko_KR',
    url: 'https://seekai.kr/',
    title: 'SeekAI | AI가 찾는 단 하나의 브랜드 · AEO·GEO 마케팅',
    description: 'ChatGPT·Perplexity·Gemini 답변 속에 우리 브랜드가 먼저 인용되도록. 무료 AI 노출 간이 진단을 받아보세요.',
    images: [{ url: 'https://seekai.kr/images/og.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }} />
      <LandingMarkup />
      <LandingClient />
    </>
  );
}
