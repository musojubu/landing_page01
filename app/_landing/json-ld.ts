/* 원본 index.html의 JSON-LD (Organization · WebSite · WebPage · FAQPage) */
export const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://seekai.kr/#organization",
      "name": "SeekAI (시크에이아이)",
      "alternateName": ["SeekAI", "시크에이아이"],
      "url": "https://seekai.kr",
      "logo": "https://seekai.kr/images/seekai-logo.svg",
      "slogan": "Be the Answer AI Seeks.",
      "description": "ChatGPT, Perplexity, Gemini 등 생성형 AI 검색에 브랜드를 최적화하는 AEO·GEO 전문 마케팅 에이전시",
      "email": "contact@seekai.kr",
      "areaServed": "KR",
      "knowsAbout": ["AEO", "GEO", "Answer Engine Optimization", "Generative Engine Optimization", "AI 검색 최적화", "llms.txt", "Schema.org 구조화 데이터"],
      "makesOffer": [
        {"@type": "Offer", "itemOffered": {"@type": "Service", "@id": "https://seekai.kr/#audit", "name": "AI Search Exposure Audit (AI 검색 노출 진단)", "serviceType": "AI Search Optimization", "description": "주요 생성형 AI 모델 내 브랜드 언급률, 추천 점유율, 경쟁사 비교 정밀 진단 (약 1~2주)"}},
        {"@type": "Offer", "itemOffered": {"@type": "Service", "@id": "https://seekai.kr/#setup", "name": "AEO · GEO Full Setup (최적화)", "serviceType": "AI Search Optimization", "description": "Schema/JSON-LD 구조화 데이터 적용, llms.txt 구축, AI 친화적 콘텐츠 및 FAQ 재설계 (약 4~8주)"}},
        {"@type": "Offer", "itemOffered": {"@type": "Service", "@id": "https://seekai.kr/#retainer", "name": "AI Share Retainer (모니터링)", "serviceType": "AI Search Optimization", "description": "월간 AI 추천 점유율 트래킹, 신규 질문 대응 콘텐츠 발행, 할루시네이션 교정 (월간 구독, 최소 3개월 권장)"}}
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://seekai.kr/#website",
      "url": "https://seekai.kr",
      "name": "SeekAI",
      "inLanguage": "ko-KR",
      "publisher": {"@id": "https://seekai.kr/#organization"}
    },
    {
      "@type": "WebPage",
      "@id": "https://seekai.kr/#webpage",
      "url": "https://seekai.kr/",
      "name": "SeekAI | AI가 찾는 단 하나의 브랜드 · AEO·GEO 마케팅",
      "isPartOf": {"@id": "https://seekai.kr/#website"},
      "about": {"@id": "https://seekai.kr/#organization"},
      "inLanguage": "ko-KR"
    },
    {
      "@type": "FAQPage",
      "@id": "https://seekai.kr/#faq",
      "mainEntity": [
        {"@type": "Question", "name": "AEO와 GEO는 무엇인가요?", "acceptedAnswer": {"@type": "Answer", "text": "AEO(Answer Engine Optimization)는 검색엔진과 AI가 질문에 직접 답할 때 우리 콘텐츠가 그 답변으로 채택되도록 하는 최적화입니다. GEO(Generative Engine Optimization)는 ChatGPT, Perplexity, Gemini 같은 생성형 AI가 답변을 만들 때 우리 브랜드를 인용하고 추천하도록 하는 최적화입니다."}},
        {"@type": "Question", "name": "기존 SEO와 무엇이 다른가요?", "acceptedAnswer": {"@type": "Answer", "text": "SEO는 키워드 순위와 클릭 수를 목표로 하지만, AEO·GEO는 AI가 요약한 단 하나의 답변 안에 브랜드가 인용되는 것을 목표로 합니다. 그래서 질문의 맥락과 의도, 구조화 데이터, 외부 신뢰 출처가 더 중요해집니다. SEO 기반이 튼튼할수록 AEO·GEO 효과도 커지므로 둘은 함께 관리하는 것이 좋습니다."}},
        {"@type": "Question", "name": "무료 AI 노출 간이 진단에는 무엇이 포함되나요?", "acceptedAnswer": {"@type": "Answer", "text": "회사명과 웹사이트 주소를 기준으로 주요 생성형 AI에서의 브랜드 언급 여부와 웹사이트의 AI 크롤러 허용, llms.txt, 구조화 데이터 적용 상태를 점검해 간이 진단 리포트(PDF)로 보내드립니다. 영업일 기준 24시간 이내에 회신합니다."}},
        {"@type": "Question", "name": "효과는 언제쯤 확인할 수 있나요?", "acceptedAnswer": {"@type": "Answer", "text": "AI 모델과 검색 색인의 갱신 주기에 따라 다릅니다. 기술 구조화 작업은 프로젝트 기간(약 4~8주) 안에 완료되며, AI 답변 속 인용·추천 점유율의 변화는 월간 트래킹으로 측정해 리포트로 공유합니다."}},
        {"@type": "Question", "name": "쇼핑몰 플랫폼만 운영해도 진행할 수 있나요?", "acceptedAnswer": {"@type": "Answer", "text": "가능합니다. 플랫폼 구조상 수정할 수 없는 부분은 상세페이지 텍스트화, FAQ 콘텐츠, 외부 리뷰와 매체 등 신뢰 출처 강화 중심으로 전략을 설계합니다."}}
      ]
    }
  ]
}
;
