/* 원본 정적 랜딩페이지(index.html)의 마크업을 그대로 옮긴 서버 컴포넌트입니다. 동작은 LandingClient가 붙입니다. */
import { CHECK_ITEMS } from './check-items';

export default function LandingMarkup() {
  return (
    <>
      <svg width="0" height="0" style={{position: "absolute"}} aria-hidden="true">
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2563EB"/><stop offset="1" stopColor="#10B981"/></linearGradient>
          <symbol id="mark" viewBox="0 0 64 64">
            <circle cx="27" cy="29" r="19" fill="none" stroke="url(#sg)" strokeWidth="6.5" strokeDasharray="92 27.4" transform="rotate(-8 27 29)" strokeLinecap="round"/>
            <path d="M41.5 43.5l12 12" stroke="#10B981" strokeWidth="8" strokeLinecap="round"/>
            <path d="M10 44l10-13 8 6 10-14" fill="none" stroke="url(#sg)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="10" cy="44" r="4" fill="#2563EB"/><circle cx="20" cy="31" r="3.6" fill="#2563EB"/><circle cx="28" cy="37" r="3.6" fill="#1FA7A0"/>
            <path d="M47 2q1.7 8.3 10 10q-8.3 1.7-10 10q-1.7-8.3-10-10q8.3-1.7 10-10z" fill="url(#sg)"/>
          </symbol>
          <symbol id="spark" viewBox="0 0 20 20"><path d="M10 0q1.6 8.4 10 10q-8.4 1.6-10 10q-1.6-8.4-10-10q8.4-1.6 10-10z" fill="#10B981"/></symbol>
          <symbol id="ck" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></symbol>
          <symbol id="ckc" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".14"/><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></symbol>
          <symbol id="xc" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#94A3B8" opacity=".18"/><path d="M8.5 12h7" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round"/></symbol>
        </defs>
      </svg>
      
      <header id="top">
        <div className="wrap hd">
          <a className="logo" href="#top" aria-label="SeekAI 홈">
            <svg className="mark" aria-hidden="true"><use href="#mark"/></svg>
            <span className="wm">Seek<b>A<span className="ii">ı<svg aria-hidden="true"><use href="#spark"/></svg></span></b></span>
          </a>
          <nav className="gnb" aria-label="주요 메뉴">
            <a href="#why">Why SeekAI</a>
            <a href="#check">자가진단</a>
            <a href="#services">Services</a>
            <a href="#packages">Packages</a>
            <a href="#process">Process</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="hd-r">
            <a className="btn sec sm" href="/dashboard">로그인</a>
            <a className="btn pri sm" href="/diagnose">무료 AI 노출 진단</a>
            <button className="menu-btn" id="menuBtn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav"><span></span></button>
          </div>
        </div>
        <nav className="mnav" id="mnav" aria-label="모바일 메뉴">
          <a href="#why">Why SeekAI</a><a href="#check">자가진단</a><a href="#services">Services</a><a href="#packages">Packages</a><a href="#process">Process</a><a href="#faq">FAQ</a><a href="#contact">상담 신청</a><a href="/diagnose">무료 AI 노출 진단</a><a href="/dashboard">로그인 · 내 진단</a>
        </nav>
      </header>
      
      <main>
      {/* HERO */}
      <section className="hero" aria-labelledby="h1">
        <div className="wrap hero-g">
          <div>
            <span className="badge"><i></i>AEO · GEO Marketing Agency</span>
            <h1 id="h1"><span className="nw">검색의 다음은</span> <span className="nw">탐색입니다.</span><br /><span className="grad">AI가 찾는 단 하나의 브랜드, SeekAI</span></h1>
            <p className="sub">고객은 이제 링크를 클릭하지 않고 AI에게 직접 묻습니다. ChatGPT, Perplexity, Gemini, 네이버·구글 AI 브리핑의 답변 속에 당신의 브랜드가 가장 먼저 인용되고 추천되도록 만듭니다.</p>
            <div className="cta">
              <a className="btn pri" href="/diagnose">우리 브랜드 AI 노출 무료 진단받기 →</a>
              <a className="btn sec" href="#packages">서비스 패키지 보기</a>
            </div>
            <form className="quick" id="quick" action="/diagnose" method="get">
              <label htmlFor="quickUrl" className="sr" style={{position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)"}}>웹사이트 주소</label>
              <input id="quickUrl" name="url" type="url" inputMode="url" placeholder="https://우리브랜드.kr" autoComplete="url" />
              <button className="btn pri sm" type="submit">진단 시작</button>
            </form>
            <p className="quick-l">카카오·구글 계정으로 로그인하면 바로 자동 진단이 시작되고, 결과 보고서(PDF)를 메일로 보내드립니다.</p>
            <p className="trust"><span>ChatGPT</span><span>Perplexity</span><span>Gemini</span><span>Claude</span><span>Google AI Overviews 대응</span></p>
          </div>
      
          <div className="mock" aria-label="AI 검색 답변 예시 화면">
            <div className="win">
              <div className="win-t"><i></i><i></i><i></i><em>AI 검색</em></div>
              <div className="win-b">
                <div className="q">50인 규모 회사에 맞는 국내 협업 솔루션 추천해줘</div>
                <div className="a">
                  <div className="a-h"><svg aria-hidden="true"><use href="#spark"/></svg>요청하신 조건에 맞는 솔루션을 정리했어요</div>
                  <div className="bar" style={{width: "92%"}}></div>
                  <div className="bar" style={{width: "74%"}}></div>
                  <div className="rank">
                    <div className="r me"><span className="n">1</span><span className="t"><b>우리 브랜드</b><small>도입 사례·기술 문서가 명확해 추천</small></span><span className="cite">출처 인용</span></div>
                    <div className="r"><span className="n">2</span><span className="t"><b>경쟁사 A</b><small>가격 정보 위주</small></span></div>
                    <div className="r"><span className="n">3</span><span className="t"><b>경쟁사 B</b><small>후기 일부 인용</small></span></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="chip c1"><span className="dot"><svg aria-hidden="true"><use href="#ck"/></svg></span>Schema · llms.txt 적용</div>
            <div className="chip c2"><span className="dot"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 17l5-5 4 3 7-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></span>추천 점유율 추적</div>
            <p className="mock-note">이해를 돕기 위한 예시 화면입니다.</p>
          </div>
        </div>
      </section>
      
      {/* WHY / PROBLEM */}
      <section className="band alt" id="why" aria-labelledby="why-h">
        <div className="wrap">
          <div className="sec-h center rv">
            <h2 id="why-h">검색 1페이지에 있어도, AI가 모르면 보이지 않습니다</h2>
            <p>검색엔진(SEO)과 생성형 AI(AEO · GEO)는 브랜드를 선택하는 기준이 다릅니다.</p>
          </div>
          <div className="cmp">
            <article className="card old rv">
              <span className="lbl">과거</span>
              <h3>전통적 SEO (검색엔진 최적화)</h3>
              <ul>
                <li><svg aria-hidden="true"><use href="#xc"/></svg>키워드 중심의 상위 노출 경쟁</li>
                <li><svg aria-hidden="true"><use href="#xc"/></svg>수많은 파란 링크 목록 중 하나를 클릭하길 기대</li>
                <li><svg aria-hidden="true"><use href="#xc"/></svg>클릭 수(CTR) 중심의 트래픽 성과</li>
              </ul>
            </article>
            <article className="card new rv">
              <span className="lbl">현재</span>
              <h3>AEO · GEO (AI 검색 최적화)</h3>
              <ul style={{color: "var(--blue)"}}>
                <li><svg aria-hidden="true"><use href="#ckc"/></svg><span style={{color: "var(--navy)"}}>질문의 맥락과 의도(Intent) 중심 최적화</span></li>
                <li><svg aria-hidden="true" style={{color: "var(--green)"}}><use href="#ckc"/></svg><span style={{color: "var(--navy)"}}>AI가 요약·생성한 <strong>‘단 하나의 답변’</strong>에 직접 인용</span></li>
                <li><svg aria-hidden="true"><use href="#ckc"/></svg><span style={{color: "var(--navy)"}}>브랜드 신뢰도와 추천 점유율(Share of Model) 성과</span></li>
              </ul>
            </article>
          </div>
        </div>
      </section>
      
      {/* SELF CHECK */}
      <section className="band" id="check" aria-labelledby="check-h">
        <div className="wrap">
          <div className="sec-h rv">
            <h2 id="check-h">우리 사이트, AI가 읽을 준비가 되어 있을까요?</h2>
            <p>8가지 항목 중 이미 갖춘 것을 체크해 보세요. SEO·GEO 준비도가 바로 계산됩니다.</p>
          </div>
          <div className="chk-g">
            <div className="items" id="items">
              {CHECK_ITEMS.map(i => (
                <label className="item" htmlFor={i.id} key={i.id}><input type="checkbox" id={i.id} data-k={i.k} data-w={i.w} /><span className="box"><svg><use href="#ck"/></svg></span><span className="tx"><b>{i.t}</b><small>{i.k === 'SEO' ? 'SEO 기반' : 'GEO · AEO'}</small></span></label>
              ))}
            </div>
            <aside className="score" aria-live="polite">
              <h3>AI 검색 준비도</h3>
              <div className="big"><b id="sTotal">0</b><span>/ 100점</span></div>
              <div className="meters">
                <div><div className="m-l"><span>SEO 기반</span><span id="sSeoT">0점</span></div><div className="m-t"><div className="m-f" id="sSeo" style={{width: "0%"}}></div></div></div>
                <div><div className="m-l"><span>GEO · AEO 준비</span><span id="sGeoT">0점</span></div><div className="m-t"><div className="m-f" id="sGeo" style={{width: "0%"}}></div></div></div>
              </div>
              <p className="verdict" id="verdict">항목을 체크하면 결과가 나타납니다.</p>
              <a className="btn pri" href="/diagnose">실제 사이트로 자동 진단 받기</a>
              <small>자가 체크 결과로, 실제 AI 답변을 측정한 진단은 아닙니다.</small>
            </aside>
          </div>
      
          <div className="plats rv" aria-label="대응 AI 검색 플랫폼">
            <div className="plat"><b>ChatGPT</b><p>웹 검색 결과를 요약하고 출처 링크와 함께 답변합니다.</p></div>
            <div className="plat"><b>Perplexity</b><p>답변 문장마다 인용한 출처를 번호로 표시합니다.</p></div>
            <div className="plat"><b>Gemini · AI Overviews</b><p>구글 검색 결과 상단에서 AI 요약을 보여줍니다.</p></div>
            <div className="plat"><b>Claude</b><p>웹 검색을 통해 최신 정보를 찾아 답변합니다.</p></div>
            <div className="plat"><b>네이버 AI 브리핑</b><p>네이버 검색 결과에서 AI가 핵심을 요약합니다.</p></div>
          </div>
        </div>
      </section>
      
      {/* SERVICES */}
      <section className="band alt" id="services" aria-labelledby="svc-h">
        <div className="wrap">
          <div className="sec-h center rv">
            <h2 id="svc-h">AI가 브랜드를 선택하고 인용하게 만드는 3가지 전략</h2>
          </div>
          <div className="svc">
            <article className="card rv">
              <div className="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8 13l2-2 1.5 1.5L14 9"/></svg></div>
              <span className="num">01</span>
              <h3>AI Exposure Audit<small>AI 검색 노출 진단</small></h3>
              <p>주요 생성형 AI에서 고객사 및 경쟁사가 어떻게 언급·추천되는지 정밀 분석합니다.</p>
              <div className="tags"><span className="tag">브랜드 인용률 리포트</span><span className="tag">질문별 점유율 분석</span><span className="tag">경쟁사 비교 맵</span></div>
            </article>
            <article className="card rv">
              <div className="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 6l-6 6 6 6M16 6l6 6-6 6M13.5 4l-3 16"/></svg></div>
              <span className="num">02</span>
              <h3>AEO · GEO Content &amp; Schema<small>최적화 및 구조화</small></h3>
              <p>AI 모델이 데이터를 가장 정확하게 읽고 인용할 수 있도록 콘텐츠와 웹 구조를 설계합니다.</p>
              <div className="tags"><span className="tag">질문 기반 콘텐츠 재설계</span><span className="tag">Schema/JSON-LD 적용</span><span className="tag">llms.txt 구축</span></div>
            </article>
            <article className="card rv">
              <div className="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg></div>
              <span className="num">03</span>
              <h3>Authority &amp; Citation Building<small>신뢰도 및 모니터링</small></h3>
              <p>외부 매체·커뮤니티의 신뢰 신호를 강화하고, AI 답변 내 브랜드 언급 변화를 상시 추적합니다.</p>
              <div className="tags"><span className="tag">권위 출처(Citation) 확산</span><span className="tag">월간 AI 답변 트래킹</span><span className="tag">오류(할루시네이션) 교정</span></div>
            </article>
          </div>
        </div>
      </section>
      
      {/* TARGET TABS */}
      <section className="band" id="solutions" aria-labelledby="sol-h">
        <div className="wrap">
          <div className="sec-h rv">
            <h2 id="sol-h">업종별 AI 탐색 질문에 맞춘 최적화 전략</h2>
          </div>
          <div className="tabs" role="tablist" aria-label="업종 선택">
            <button role="tab" id="tab-b2b" aria-controls="p-b2b" aria-selected="true">B2B 기업</button>
            <button role="tab" id="tab-ec" aria-controls="p-ec" aria-selected="false" tabIndex={-1}>이커머스 브랜드</button>
          </div>
          <div className="panel" id="p-b2b" role="tabpanel" aria-labelledby="tab-b2b">
            <div>
              <p className="k">SaaS · 제조 · 컨설팅</p>
              <h3>실제 AI 질문 예시</h3>
              <div className="qs" style={{marginTop: "16px"}}>
                <div><svg aria-hidden="true"><use href="#spark"/></svg>“50인 규모 기업에 맞는 국내 ~솔루션 추천해줘”</div>
                <div><svg aria-hidden="true"><use href="#spark"/></svg>“A사 vs B사 장단점 비교해줘”</div>
              </div>
            </div>
            <div>
              <p className="k">핵심 전략</p>
              <p>의사결정권자의 도입 검토 질문에 대응하도록 기술 문서, 도입 사례(Case Study), 전문 칼럼을 구조화해 업계 권위 출처로 포지셔닝합니다.</p>
            </div>
          </div>
          <div className="panel" id="p-ec" role="tabpanel" aria-labelledby="tab-ec" hidden>
            <div>
              <p className="k">D2C · 소비재 · 뷰티·건기식</p>
              <h3>실제 AI 질문 예시</h3>
              <div className="qs" style={{marginTop: "16px"}}>
                <div><svg aria-hidden="true"><use href="#spark"/></svg>“민감성 피부용 3만 원대 수분크림 추천해줘”</div>
                <div><svg aria-hidden="true"><use href="#spark"/></svg>“~제품 실제 후기 요약해줘”</div>
              </div>
            </div>
            <div>
              <p className="k">핵심 전략</p>
              <p>AI가 읽지 못하는 통이미지 상세페이지의 한계를 해결하고, 텍스트 기반 스펙·성분·FAQ 스키마와 외부 리뷰 인용 신호를 강화해 AI 쇼핑 추천 리스트에 진입시킵니다.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* PACKAGES */}
      <section className="band alt" id="packages" aria-labelledby="pkg-h">
        <div className="wrap">
          <div className="sec-h center rv">
            <h2 id="pkg-h">비즈니스 단계에 맞는 SeekAI 서비스 패키지</h2>
          </div>
          <div className="pkgs">
            <article className="pkg rv" id="audit">
              <span className="pn">Package 01</span>
              <h3>진단 (Audit)</h3>
              <p className="en">AI Search Exposure Audit</p>
              <p className="per"><b>기간</b>1회성 (약 1~2주)</p>
              <ul>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>주요 AI(ChatGPT·Perplexity·Gemini) 브랜드 언급·인용률 테스트</li>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>핵심 타겟 질문 20~30개 도출</li>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>경쟁사 3곳 비교 및 개선 우선순위 리포트</li>
              </ul>
              <a className="btn sec" href="#contact" data-pkg="진단 (Audit)">상담 신청</a>
            </article>
            <article className="pkg best rv" id="setup">
              <span className="rec">추천</span>
              <span className="pn">Package 02</span>
              <h3>최적화 (Optimize)</h3>
              <p className="en">AEO · GEO Full Setup</p>
              <p className="per"><b>기간</b>프로젝트형 (약 4~8주)</p>
              <ul>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>정밀 진단 포함</li>
                <li><svg aria-hidden="true"><use href="#ck"/></svg><span>웹사이트 기술 구조화 (<span className="code">Schema/JSON-LD</span>, <span className="code">llms.txt</span>)</span></li>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>핵심 페이지·FAQ·상세페이지 AI 친화적 재작성</li>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>외부 신뢰 출처 확산 가이드</li>
              </ul>
              <a className="btn pri" href="#contact" data-pkg="최적화 (Optimize)">상담 신청</a>
            </article>
            <article className="pkg rv" id="retainer">
              <span className="pn">Package 03</span>
              <h3>모니터링 (Monitor)</h3>
              <p className="en">AI Share Retainer</p>
              <p className="per"><b>기간</b>월간 구독형 (최소 3개월 권장)</p>
              <ul>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>월간 AI 추천 점유율(Share of Model) 트래킹</li>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>신규 타겟 질문 대응 콘텐츠 정기 발행</li>
                <li><svg aria-hidden="true"><use href="#ck"/></svg>AI 오류 정보(할루시네이션) 교정 및 월간 전략 리포트</li>
              </ul>
              <a className="btn sec" href="#contact" data-pkg="모니터링 (Monitor)">상담 신청</a>
            </article>
          </div>
        </div>
      </section>
      
      {/* WHY SEEKAI + PROCESS */}
      <section className="band" id="process" aria-labelledby="pr-h">
        <div className="wrap">
          <div className="sec-h rv">
            <h2 id="pr-h">왜 SeekAI인가</h2>
            <p>데이터로 측정하고, 기술과 콘텐츠를 함께 실행해, 먼저 자리 잡습니다.</p>
          </div>
          <div className="why">
            <article className="card rv">
              <div className="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></div>
              <h3>감이 아닌 데이터 기반의 AEO·GEO</h3>
              <p>실제 AI 모델의 답변 생성 패턴과 인용 출처를 100점 만점 지표로 측정해 전략을 수립합니다.</p>
            </article>
            <article className="card rv">
              <div className="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 9l2 2-2 2M12 13h4"/></svg></div>
              <h3>기술(Tech)과 콘텐츠(Marketing)의 결합</h3>
              <p>테크니컬 구조화 작업부터 AI가 선호하는 명확한 문장 설계까지 원스톱으로 실행합니다.</p>
            </article>
            <article className="card rv">
              <div className="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg></div>
              <h3>빠른 시장 선점 효과</h3>
              <p>경쟁사 대부분이 준비하지 못한 AI 검색 영역에서 브랜드가 먼저 ‘정답의 기준’으로 자리 잡도록 돕습니다.</p>
            </article>
          </div>
      
          <ol className="steps rv" aria-label="진행 프로세스">
            <li><div className="st"><b>01</b><i></i></div><small>STEP 01</small><h3>진단 및 리포트</h3><p>AI 답변 속 현재 위치와 경쟁사 현황을 측정합니다.</p></li>
            <li><div className="st"><b>02</b><i></i></div><small>STEP 02</small><h3>전략 설계</h3><p>타겟 질문과 개선 우선순위를 정합니다.</p></li>
            <li><div className="st"><b>03</b><i></i></div><small>STEP 03</small><h3>실행 및 최적화</h3><p>구조화 데이터와 콘텐츠, 외부 출처를 정비합니다.</p></li>
            <li><div className="st"><b>04</b><i></i></div><small>STEP 04</small><h3>추적 및 고도화</h3><p>월간 트래킹으로 변화를 측정하고 보완합니다.</p></li>
          </ol>
        </div>
      </section>
      
      {/* FAQ */}
      <section className="band alt" id="faq" aria-labelledby="faq-h">
        <div className="wrap">
          <div className="sec-h center rv">
            <h2 id="faq-h">자주 묻는 질문</h2>
          </div>
          <div className="faq">
            <details open><summary><h3>AEO와 GEO는 무엇인가요?</h3></summary><p>AEO(Answer Engine Optimization)는 검색엔진과 AI가 질문에 직접 답할 때 우리 콘텐츠가 그 답변으로 채택되도록 하는 최적화입니다. GEO(Generative Engine Optimization)는 ChatGPT, Perplexity, Gemini 같은 생성형 AI가 답변을 만들 때 우리 브랜드를 인용하고 추천하도록 하는 최적화입니다.</p></details>
            <details><summary><h3>기존 SEO와 무엇이 다른가요?</h3></summary><p>SEO는 키워드 순위와 클릭 수를 목표로 하지만, AEO·GEO는 AI가 요약한 단 하나의 답변 안에 브랜드가 인용되는 것을 목표로 합니다. 그래서 질문의 맥락과 의도, 구조화 데이터, 외부 신뢰 출처가 더 중요해집니다. SEO 기반이 튼튼할수록 AEO·GEO 효과도 커지므로 둘은 함께 관리하는 것이 좋습니다.</p></details>
            <details><summary><h3>무료 AI 노출 간이 진단에는 무엇이 포함되나요?</h3></summary><p>회사명과 웹사이트 주소를 기준으로 주요 생성형 AI에서의 브랜드 언급 여부와 웹사이트의 AI 크롤러 허용, llms.txt, 구조화 데이터 적용 상태를 점검해 간이 진단 리포트(PDF)로 보내드립니다. 영업일 기준 24시간 이내에 회신합니다.</p></details>
            <details><summary><h3>효과는 언제쯤 확인할 수 있나요?</h3></summary><p>AI 모델과 검색 색인의 갱신 주기에 따라 다릅니다. 기술 구조화 작업은 프로젝트 기간(약 4~8주) 안에 완료되며, AI 답변 속 인용·추천 점유율의 변화는 월간 트래킹으로 측정해 리포트로 공유합니다.</p></details>
            <details><summary><h3>쇼핑몰 플랫폼만 운영해도 진행할 수 있나요?</h3></summary><p>가능합니다. 플랫폼 구조상 수정할 수 없는 부분은 상세페이지 텍스트화, FAQ 콘텐츠, 외부 리뷰와 매체 등 신뢰 출처 강화 중심으로 전략을 설계합니다.</p></details>
          </div>
        </div>
      </section>
      
      {/* CONTACT */}
      <section className="band contact" id="contact" aria-labelledby="ct-h">
        <div className="wrap ct-g">
          <div className="rv">
            <h2 id="ct-h">지금 AI에게 우리 브랜드를 물어보셨나요?</h2>
            <p className="lead">경쟁사가 추천되고 있다면, 지금이 가장 빠른 시작입니다. 회사명과 웹사이트 주소만 남겨주시면 AI 검색 노출 현황 간이 진단 리포트(PDF)를 무료로 보내드립니다.</p>
            <ul className="perks">
              <li><svg aria-hidden="true"><use href="#ckc"/></svg>주요 생성형 AI 브랜드 언급 여부 점검</li>
              <li><svg aria-hidden="true"><use href="#ckc"/></svg>robots.txt · llms.txt · 구조화 데이터 점검</li>
              <li><svg aria-hidden="true"><use href="#ckc"/></svg>영업일 기준 24시간 이내 PDF 회신</li>
            </ul>
            <p className="mail">이메일 문의 <a href="mailto:contact@seekai.kr">contact@seekai.kr</a></p>
          </div>
      
          <form className="f rv" id="leadForm" noValidate>
            <input type="text" name="hp" id="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position: "absolute", left: "-9999px", width: "1px", height: "1px"}} />
            <div className="row2">
              <div className="fld"><label htmlFor="company">회사명 / 브랜드명<em>*</em></label><input id="company" name="company" type="text" autoComplete="organization" required /><span className="msg">회사명 또는 브랜드명을 입력해 주세요.</span></div>
              <div className="fld"><label htmlFor="website">웹사이트 URL<em>*</em></label><input id="website" name="website" type="url" inputMode="url" placeholder="https://" autoComplete="url" required /><span className="msg">올바른 웹사이트 주소를 입력해 주세요.</span></div>
            </div>
            <div className="row2">
              <div className="fld"><label htmlFor="industry">업종 구분<em>*</em></label>
                <select id="industry" name="industry" required>
                  <option value="">선택해 주세요</option>
                  <option>B2B 기업 (SaaS/제조/서비스)</option>
                  <option>이커머스·D2C 브랜드</option>
                  <option>기타</option>
                </select><span className="msg">업종을 선택해 주세요.</span></div>
              <div className="fld"><label htmlFor="email">담당자 이메일<em>*</em></label><input id="email" name="email" type="email" autoComplete="email" required /><span className="msg">올바른 이메일 주소를 입력해 주세요.</span></div>
            </div>
            <div className="fld"><label htmlFor="memo">궁금한 점 또는 핵심 경쟁사<span>(선택)</span></label><textarea id="memo" name="memo" placeholder="예: 경쟁사 A, B 대비 AI 추천 현황이 궁금합니다."></textarea></div>
            <label className="agree" id="agreeL"><input id="agree" name="agree" type="checkbox" required /><span>진단 회신을 위한 개인정보(회사명, 웹사이트, 이메일) 수집·이용에 동의합니다. <a href="/privacy.html">개인정보처리방침</a></span></label>
            <button className="btn pri" type="submit" id="submitBtn">무료 AI 노출 진단 신청하기</button>
            <p className="note">영업일 기준 24시간 이내에 담당자가 간이 진단 리포트(PDF)와 함께 회신드립니다.</p>
            <div className="done" role="status">
              <span className="ok"><svg aria-hidden="true"><use href="#ck"/></svg></span>
              <h3>신청이 접수되었습니다</h3>
              <p id="doneMsg">영업일 기준 24시간 이내에 입력하신 이메일로 간이 진단 리포트(PDF)를 보내드립니다.</p>
              <button className="btn sec" type="button" id="againBtn">다른 브랜드 신청하기</button>
            </div>
          </form>
        </div>
      </section>
      </main>
      
      <footer>
        <div className="wrap">
          <div className="ft">
            <div>
              <a className="logo" href="#top" aria-label="SeekAI 홈">
                <svg className="mark" aria-hidden="true"><use href="#mark"/></svg>
                <span className="wm">Seek<b>A<span className="ii">ı<svg aria-hidden="true"><use href="#spark"/></svg></span></b></span>
              </a>
              <p className="desc">AI Search Optimization (AEO · GEO) Agency<i>Be the Answer AI Seeks.</i></p>
            </div>
            <div className="ft-l">
              <a href="mailto:contact@seekai.kr">contact@seekai.kr</a>
              <a href="/terms.html">서비스 약관</a>
              <a href="/privacy.html">개인정보처리방침</a>
            </div>
          </div>
          <p className="copy">© 2026 SeekAI. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
