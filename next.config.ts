import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // PDF 보고서용 한글 폰트(Pretendard, OFL)를 서버 함수에 함께 묶습니다.
  outputFileTracingIncludes: {
    '/api/report/[id]/pdf': ['./node_modules/pretendard/dist/public/static/alternative/Pretendard-{Regular,Bold}.ttf'],
    '/api/diagnose': ['./node_modules/pretendard/dist/public/static/alternative/Pretendard-{Regular,Bold}.ttf'],
  },
  serverExternalPackages: ['@react-pdf/renderer'],
  async redirects() {
    // seekai.co.kr · www → seekai.kr 301 (대표 도메인 하나로 모읍니다)
    return ['seekai.co.kr', 'www.seekai.co.kr', 'www.seekai.kr'].map((host) => ({
      source: '/:path*',
      has: [{ type: 'host' as const, value: host }],
      destination: 'https://seekai.kr/:path*',
      permanent: true,
    }));
  },
  async headers() {
    return [
      { source: '/llms.txt', headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }] },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
