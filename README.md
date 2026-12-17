# SeekAI (seekai.kr)

AEO·GEO 마케팅 에이전시 SeekAI의 랜딩페이지와 무료 AI 노출 자동 진단 서비스입니다.

- **랜딩페이지** `/`: 기존 정적 페이지를 Next.js로 옮겼습니다. 마크업은 서버에서 그대로 렌더링되어 AI 크롤러가 JS 없이도 전부 읽습니다.
- **카카오·구글 로그인** `/login`: Supabase Auth
- **자동 진단** `/diagnose` → `/report/[id]`: 웹사이트 18개 항목 점검 + ChatGPT·Gemini·Perplexity·Claude에 실제로 질문해 브랜드 언급 확인 → 점수·개선 과제 → PDF 보고서 메일 발송
- **내 진단** `/dashboard`, **관리자** `/admin` (신청서·진단 목록)
- **상담 신청 폼** (랜딩 하단): DB 저장 + 관리자 알림 메일 + 신청자 접수 확인 메일

## 구조

| 경로 | 역할 |
|---|---|
| `app/page.tsx`, `app/_landing/` | 랜딩페이지 (마크업·JSON-LD·자가진단·폼 스크립트) |
| `app/login`, `app/auth/*` | 소셜 로그인, OAuth 콜백, 로그아웃 |
| `app/api/diagnose` | 진단 시작(로그인·하루 횟수 제한) → 응답 후 백그라운드 실행 |
| `lib/diagnose/safe-fetch.ts` | 사용자 입력 URL을 안전하게 가져오기 (사설망 차단, 크기·시간 제한) |
| `lib/diagnose/technical.ts` | robots.txt AI 크롤러 허용, llms.txt, 사이트맵, JSON-LD, 메타, 본문 텍스트 등 18개 항목 |
| `lib/diagnose/ai.ts` | AI 답변 속 브랜드 언급 점검 (키가 있는 서비스만 사용) |
| `lib/report/pdf.tsx` | PDF 보고서 (Pretendard 폰트) |
| `lib/mail.ts` | Resend 메일 (보고서, 신청 알림) |
| `supabase/migrations/0001_init.sql` | DB 테이블과 접근 권한(RLS) |
| `public/` | robots.txt, llms.txt, sitemap.xml, 약관·개인정보처리방침, 이미지 |

### 점수 계산

- 기술 준비도(100): AI 크롤링·접근성 44 + 구조화 데이터 20 + 메타·콘텐츠 36
- AI 답변 노출(100): 브랜드 인지 질문 1점, “○○ 추천” 질문 2점(4위 이하면 1점)
- 종합 = 기술 60% + AI 40% (AI 키가 없으면 기술 점수만)

## 직접 준비할 것

### 1. Supabase (로그인·DB) — 무료 플랜으로 시작 가능

1. [supabase.com](https://supabase.com)에서 프로젝트 생성 (리전: Northeast Asia (Seoul))
2. SQL Editor에서 `supabase/migrations/0001_init.sql` 실행
3. Project Settings > API Keys에서 URL, Publishable key, Secret key 복사 → 환경변수
4. Authentication > URL Configuration
   - Site URL: `https://seekai.kr`
   - Redirect URLs: `https://seekai.kr/auth/callback`, `http://localhost:3000/auth/callback`
5. Authentication > Sign In / Providers에서 Kakao, Google 켜고 아래 키 입력

### 2. 카카오 로그인

1. [Kakao Developers](https://developers.kakao.com) > 내 애플리케이션 > 앱 생성
2. 앱 키 > **REST API 키** → Supabase Kakao의 Client ID
3. 보안 > **Client Secret** 생성·활성화 → Supabase Kakao의 Client Secret
4. 카카오 로그인 활성화, Redirect URI에 Supabase가 보여주는 콜백 주소(`https://<프로젝트>.supabase.co/auth/v1/callback`) 등록
5. 동의항목: 닉네임·프로필 사진. **카카오계정(이메일)은 비즈 앱 전환(사업자 정보 등록) 후 받을 수 있습니다.** 이메일이 없으면 보고서 메일을 보낼 수 없으니 비즈 앱 전환을 권장합니다. 전환 전에는 Supabase Kakao 설정에서 “Allow users without an email”을 켜야 로그인이 됩니다.

### 3. 구글 로그인

1. [Google Cloud Console](https://console.cloud.google.com) > API 및 서비스 > OAuth 동의 화면 구성 (외부, 앱 이름 SeekAI, 도메인 seekai.kr)
2. 사용자 인증 정보 > OAuth 클라이언트 ID (웹 애플리케이션)
   - 승인된 리디렉션 URI: Supabase가 보여주는 콜백 주소
3. Client ID / Secret → Supabase Google 설정에 입력

### 4. 메일 (Resend)

1. [resend.com](https://resend.com) 가입 > Domains > `seekai.kr` 추가
2. 안내되는 DNS 레코드(SPF·DKIM TXT, MX)를 도메인 관리 업체(가비아 등)에 등록 → Verify
3. API Key 생성 → `RESEND_API_KEY`
4. 받을 주소 `ADMIN_EMAILS`에 신청 알림을 받을 메일(쉼표로 여러 개)

### 5. AI API 키 (선택, 넣은 것만 사용)

| 서비스 | 발급 | 환경변수 |
|---|---|---|
| ChatGPT | platform.openai.com | `OPENAI_API_KEY` |
| Gemini | aistudio.google.com | `GEMINI_API_KEY` |
| Perplexity | perplexity.ai > API | `PERPLEXITY_API_KEY` |
| Claude | console.anthropic.com | `ANTHROPIC_API_KEY` |

진단 1건에 서비스마다 질문 2~3개(웹 검색 포함)를 보냅니다. 사용료는 각 서비스 요금표를 확인하세요. 모델은 `*_MODEL` 환경변수로 바꿀 수 있습니다. 하루 진단 횟수는 `DIAGNOSIS_DAILY_LIMIT`(기본 5회)로 제한합니다.

### 6. 배포 (Vercel)

1. Vercel에서 이 저장소 Import → 환경변수(`.env.example` 참고) 입력 → Deploy
2. Settings > Domains에 `seekai.kr`, `www.seekai.kr`, `seekai.co.kr`, `www.seekai.co.kr` 추가
   - `seekai.kr` 외 주소는 `next.config.ts`의 리디렉션으로 seekai.kr에 301 이동합니다.
3. 진단은 응답 후 백그라운드로 최대 300초 실행됩니다. Vercel Fluid compute(기본값)에서 동작합니다.

## 로컬 실행

```bash
cp .env.example .env.local   # 값 채우기
npm install
npm run dev                  # http://localhost:3000
```

## 확인이 필요한 부분

- `public/privacy.html`, `public/terms.html`은 **초안**입니다. 사업자 정보, 수탁사, 국외 이전 항목을 확인하고 법률 검토를 받으세요.
- AI 답변은 질문·시점·지역에 따라 달라지므로 보고서에 그렇게 안내합니다.
- 진단의 백그라운드 실행은 `after()`를 씁니다. 사용량이 늘어 실패가 잦아지면 큐(예: Vercel Queues, Inngest)로 옮기세요.
