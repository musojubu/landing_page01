/* 랜딩페이지 자가진단 8개 항목 (가중치 합 100) */
export const CHECK_ITEMS = [
  { id: 'c1', t: 'robots.txt에서 GPTBot·PerplexityBot 등 AI 크롤러를 허용한다', k: 'GEO', w: 12 },
  { id: 'c2', t: '사이트 루트에 llms.txt 파일이 있다', k: 'GEO', w: 10 },
  { id: 'c3', t: 'Organization·Product·FAQ 등 구조화 데이터(JSON-LD)를 적용했다', k: 'SEO', w: 14 },
  { id: 'c4', t: '제품·서비스 핵심 정보가 이미지가 아닌 텍스트로 제공된다', k: 'GEO', w: 12 },
  { id: 'c5', t: '고객이 실제로 묻는 질문에 답하는 FAQ·가이드 콘텐츠가 있다', k: 'GEO', w: 14 },
  { id: 'c6', t: '페이지마다 제목·메타 설명·H1 구조가 정리되어 있다', k: 'SEO', w: 12 },
  { id: 'c7', t: '외부 매체·커뮤니티·리뷰에 브랜드가 꾸준히 언급된다', k: 'GEO', w: 14 },
  { id: 'c8', t: 'HTTPS·모바일 대응·빠른 로딩 속도를 갖추고 있다', k: 'SEO', w: 12 },
] as const;
