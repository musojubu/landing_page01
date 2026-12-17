import 'server-only';
import * as cheerio from 'cheerio';
import { FetchBlockedError, safeFetch, type FetchResult } from './safe-fetch';
import type { Check, CheckStatus } from './types';

export const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Yeti'];

const st = (ok: boolean, partial = false): CheckStatus => (ok ? 'pass' : partial ? 'warn' : 'fail');

/** robots.txt에서 특정 봇이 사이트 전체를 차단당했는지 판단합니다 (간이 파서). */
export function robotsBlocks(robots: string, bot: string): boolean {
  const groups: { agents: string[]; rules: string[] }[] = [];
  let cur: { agents: string[]; rules: string[] } | null = null;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === 'user-agent') {
      if (!cur || cur.rules.length) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(val.toLowerCase());
    } else if (cur && (key === 'disallow' || key === 'allow')) {
      cur.rules.push(`${key}:${val}`);
    }
  }
  const pick = groups.find((g) => g.agents.includes(bot.toLowerCase())) || groups.find((g) => g.agents.includes('*'));
  if (!pick) return false;
  const disallowAll = pick.rules.includes('disallow:/');
  const allowAll = pick.rules.includes('allow:/');
  return disallowAll && !allowAll;
}

async function tryFetch(url: string, accept?: string): Promise<FetchResult | null> {
  try {
    return await safeFetch(url, accept);
  } catch {
    return null;
  }
}

export interface TechnicalOutput {
  finalUrl: string;
  responseMs: number;
  checks: Check[];
  pageTitle: string;
  pageDescription: string;
}

export async function runTechnicalChecks(inputUrl: string): Promise<TechnicalOutput> {
  let page: FetchResult;
  try {
    page = await safeFetch(inputUrl);
  } catch (e) {
    const code = (e as { cause?: { code?: string } })?.cause?.code;
    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') throw new Error('사이트 주소를 찾을 수 없습니다. 도메인을 확인해 주세요.');
    if (e instanceof Error && e.name === 'TimeoutError') throw new Error('사이트 응답이 너무 늦어 진단하지 못했습니다.');
    if (e instanceof FetchBlockedError) throw e;
    throw new Error('사이트에 접속하지 못했습니다. 주소가 맞는지, 해외 접속을 막고 있지 않은지 확인해 주세요.');
  }
  if (page.status >= 400) throw new Error(`사이트가 ${page.status} 오류를 돌려주었습니다. 주소를 확인해 주세요.`);
  const final = new URL(page.url);
  const origin = final.origin;

  const [robotsRes, llmsRes, sitemapRes] = await Promise.all([
    tryFetch(`${origin}/robots.txt`, 'text/plain,*/*'),
    tryFetch(`${origin}/llms.txt`, 'text/plain,text/markdown,*/*'),
    tryFetch(`${origin}/sitemap.xml`, 'application/xml,text/xml,*/*'),
  ]);

  const $ = cheerio.load(page.body);
  const checks: Check[] = [];
  const add = (c: Check) => checks.push(c);

  // ---------- 크롤링·접근성 (44) ----------
  const https = final.protocol === 'https:';
  add({ id: 'https', category: 'crawl', label: 'HTTPS 보안 연결', status: st(https), points: https ? 8 : 0, max: 8,
    detail: https ? '최종 주소가 HTTPS로 제공됩니다.' : '최종 주소가 HTTP입니다.',
    fix: 'SSL 인증서를 적용하고 모든 HTTP 요청을 HTTPS로 301 리디렉션하세요.' });

  const fast = page.ms < 2500;
  const ok200 = page.status === 200;
  add({ id: 'response', category: 'crawl', label: '정상 응답·응답 속도', status: st(ok200 && fast, ok200), points: ok200 ? (fast ? 6 : 3) : 0, max: 6,
    detail: `HTTP ${page.status}, 첫 페이지 응답 ${(page.ms / 1000).toFixed(1)}초${page.redirects.length ? `, 리디렉션 ${page.redirects.length}회` : ''}`,
    fix: '서버 응답을 2.5초 이내로 줄이세요(캐시·CDN·이미지 최적화). 크롤러는 느린 페이지를 덜 수집합니다.' });

  const robotsOk = !!robotsRes && robotsRes.status === 200 && !/<html/i.test(robotsRes.body.slice(0, 500));
  const robotsTxt = robotsOk ? robotsRes!.body : '';
  const blocked = robotsOk ? AI_BOTS.filter((b) => robotsBlocks(robotsTxt, b)) : [];
  const allowedCount = AI_BOTS.length - blocked.length;
  add({ id: 'robots', category: 'crawl', label: 'robots.txt의 AI 크롤러 허용', status: robotsOk ? st(blocked.length === 0, allowedCount > 0) : 'warn',
    points: robotsOk ? Math.round((12 * allowedCount) / AI_BOTS.length) : 8, max: 12,
    detail: !robotsOk ? 'robots.txt를 찾지 못했습니다. 차단은 없지만 크롤러 안내가 없습니다.'
      : blocked.length ? `차단된 AI 크롤러: ${blocked.join(', ')}` : `주요 AI 크롤러 ${AI_BOTS.length}종을 모두 허용합니다.`,
    fix: `robots.txt에 ${AI_BOTS.join(', ')} 등의 User-agent를 Allow로 명시하고 Sitemap 위치를 적으세요.` });

  const llmsOk = !!llmsRes && llmsRes.status === 200 && llmsRes.body.trim().length > 20 && !/<html|<!doctype/i.test(llmsRes.body.slice(0, 500));
  add({ id: 'llms', category: 'crawl', label: 'llms.txt 제공', status: st(llmsOk), points: llmsOk ? 8 : 0, max: 8,
    detail: llmsOk ? `/llms.txt가 있습니다 (${llmsRes!.body.length.toLocaleString()}자).` : '/llms.txt가 없습니다.',
    fix: '사이트 루트에 브랜드 소개, 핵심 서비스, 주요 페이지 링크를 마크다운으로 정리한 llms.txt를 두세요.' });

  const sitemapInRobots = /^\s*sitemap\s*:/im.test(robotsTxt);
  const sitemapOk = sitemapInRobots || (!!sitemapRes && sitemapRes.status === 200 && /<(urlset|sitemapindex)/i.test(sitemapRes.body));
  add({ id: 'sitemap', category: 'crawl', label: 'sitemap.xml', status: st(sitemapOk), points: sitemapOk ? 6 : 0, max: 6,
    detail: sitemapOk ? '사이트맵이 확인됩니다.' : '사이트맵을 찾지 못했습니다.',
    fix: 'sitemap.xml을 만들고 robots.txt와 서치콘솔(구글·네이버)에 등록하세요.' });

  const metaRobots = ($('meta[name="robots"]').attr('content') || '') + ' ' + (page.headers['x-robots-tag'] || '');
  const noindex = /noindex/i.test(metaRobots);
  add({ id: 'indexable', category: 'crawl', label: '색인 허용 (noindex 없음)', status: st(!noindex), points: noindex ? 0 : 4, max: 4,
    detail: noindex ? 'noindex가 설정되어 검색·AI 색인에서 빠집니다.' : '색인을 막는 설정이 없습니다.',
    fix: '공개 페이지의 meta robots / X-Robots-Tag에서 noindex를 제거하세요.' });

  // ---------- 구조화 데이터 (20) ----------
  const types = new Set<string>();
  let jsonLdCount = 0;
  const collect = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(collect);
    const o = node as Record<string, unknown>;
    const t = o['@type'];
    if (typeof t === 'string') types.add(t);
    if (Array.isArray(t)) t.forEach((x) => typeof x === 'string' && types.add(x));
    Object.values(o).forEach(collect);
  };
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      collect(JSON.parse($(el).text()));
      jsonLdCount++;
    } catch {
      /* 잘못된 JSON-LD는 무시 */
    }
  });
  const hasMicrodata = $('[itemscope]').length > 0;
  add({ id: 'jsonld', category: 'structure', label: 'JSON-LD 구조화 데이터', status: st(jsonLdCount > 0, hasMicrodata), points: jsonLdCount ? 8 : hasMicrodata ? 4 : 0, max: 8,
    detail: jsonLdCount ? `JSON-LD ${jsonLdCount}개, 타입: ${[...types].slice(0, 10).join(', ') || '없음'}` : hasMicrodata ? '마이크로데이터만 있습니다.' : '구조화 데이터가 없습니다.',
    fix: 'Schema.org JSON-LD로 브랜드·서비스·FAQ 정보를 기계가 읽을 수 있게 표시하세요.' });

  const org = ['Organization', 'Corporation', 'LocalBusiness', 'Store', 'OnlineStore', 'ProfessionalService'].some((t) => types.has(t));
  add({ id: 'org', category: 'structure', label: 'Organization(브랜드) 스키마', status: st(org), points: org ? 6 : 0, max: 6,
    detail: org ? '브랜드(조직) 정보가 스키마로 표시되어 있습니다.' : 'Organization/LocalBusiness 스키마가 없습니다.',
    fix: 'Organization 스키마에 정식 명칭, 로고, 연락처, sameAs(공식 SNS·위키 등)를 넣어 AI가 브랜드를 하나의 실체로 인식하게 하세요.' });

  const rich = ['FAQPage', 'Product', 'Service', 'Article', 'BlogPosting', 'HowTo', 'Review', 'AggregateRating', 'Offer'].filter((t) => types.has(t));
  add({ id: 'richschema', category: 'structure', label: 'FAQ·상품·서비스 스키마', status: st(rich.length >= 2, rich.length === 1), points: rich.length >= 2 ? 6 : rich.length ? 3 : 0, max: 6,
    detail: rich.length ? `확인된 타입: ${rich.join(', ')}` : 'FAQPage, Product, Service 등 답변형 스키마가 없습니다.',
    fix: '자주 묻는 질문은 FAQPage, 상품은 Product·Offer, 서비스는 Service 스키마로 표시하세요.' });

  // ---------- 메타·콘텐츠 (36) ----------
  const title = $('title').first().text().trim();
  const tLen = [...title].length;
  add({ id: 'title', category: 'content', label: '페이지 제목(title)', status: st(tLen >= 10 && tLen <= 60, tLen > 0), points: tLen >= 10 && tLen <= 60 ? 5 : tLen ? 3 : 0, max: 5,
    detail: title ? `“${title.slice(0, 80)}” (${tLen}자)` : 'title이 없습니다.',
    fix: '브랜드명과 핵심 서비스를 담은 10~60자 제목을 쓰세요.' });

  const desc = ($('meta[name="description"]').attr('content') || '').trim();
  const dLen = [...desc].length;
  add({ id: 'description', category: 'content', label: '메타 설명(description)', status: st(dLen >= 50 && dLen <= 160, dLen > 0), points: dLen >= 50 && dLen <= 160 ? 5 : dLen ? 3 : 0, max: 5,
    detail: desc ? `${dLen}자` : '메타 설명이 없습니다.',
    fix: '누가, 무엇을, 왜 좋은지를 한 문단(50~160자)으로 요약하세요. AI 요약문의 재료가 됩니다.' });

  const h1 = $('h1').length;
  add({ id: 'h1', category: 'content', label: 'H1 제목 구조', status: st(h1 === 1, h1 > 1), points: h1 === 1 ? 4 : h1 > 1 ? 2 : 0, max: 4,
    detail: `H1 ${h1}개, H2 ${$('h2').length}개`,
    fix: '페이지마다 H1은 하나, 하위 주제는 H2·H3로 나눠 문서 구조를 분명히 하세요.' });

  const og = ['og:title', 'og:description', 'og:image'].filter((p) => $(`meta[property="${p}"]`).attr('content'));
  add({ id: 'og', category: 'content', label: 'Open Graph 공유 태그', status: st(og.length === 3, og.length > 0), points: Math.round((4 * og.length) / 3), max: 4,
    detail: og.length ? `${og.join(', ')} 확인` : 'OG 태그가 없습니다.',
    fix: 'og:title, og:description, og:image를 지정하세요.' });

  const canonical = $('link[rel="canonical"]').attr('href');
  add({ id: 'canonical', category: 'content', label: '대표 주소(canonical)', status: st(!!canonical), points: canonical ? 3 : 0, max: 3,
    detail: canonical ? canonical : 'canonical이 없습니다.',
    fix: '중복 주소(www, http, 파라미터)를 하나로 모으도록 canonical을 지정하세요.' });

  const lang = $('html').attr('lang');
  add({ id: 'lang', category: 'content', label: '문서 언어(lang)', status: st(!!lang), points: lang ? 2 : 0, max: 2,
    detail: lang ? `lang="${lang}"` : 'html lang 속성이 없습니다.', fix: '<html lang="ko">처럼 문서 언어를 지정하세요.' });

  const $text = cheerio.load(page.body);
  $text('script,style,noscript,svg,template').remove();
  const text = $text('body').text().replace(/\s+/g, ' ').trim();
  const tl = text.length;
  add({ id: 'text', category: 'content', label: 'JS 없이 읽히는 본문 텍스트', status: st(tl >= 800, tl >= 200), points: tl >= 800 ? 8 : tl >= 200 ? 4 : 0, max: 8,
    detail: `HTML에서 바로 읽히는 본문 약 ${tl.toLocaleString()}자`,
    fix: '대부분의 AI 크롤러는 자바스크립트를 실행하지 않습니다. 핵심 소개·스펙·FAQ를 이미지가 아닌 HTML 텍스트로 서버에서 렌더링하세요.' });

  const imgs = $('img');
  const withAlt = imgs.filter((_, el) => !!($(el).attr('alt') || '').trim()).length;
  const ratio = imgs.length ? withAlt / imgs.length : 1;
  add({ id: 'alt', category: 'content', label: '이미지 대체 텍스트(alt)', status: st(ratio >= 0.8, ratio >= 0.4), points: ratio >= 0.8 ? 3 : ratio >= 0.4 ? 1 : 0, max: 3,
    detail: imgs.length ? `이미지 ${imgs.length}개 중 ${withAlt}개에 alt 있음` : '이미지가 없습니다.',
    fix: '의미 있는 이미지에 내용을 설명하는 alt를 넣으세요.' });

  const viewport = !!$('meta[name="viewport"]').attr('content');
  add({ id: 'viewport', category: 'content', label: '모바일 대응(viewport)', status: st(viewport), points: viewport ? 2 : 0, max: 2,
    detail: viewport ? 'viewport 메타가 있습니다.' : 'viewport 메타가 없습니다.', fix: '<meta name="viewport" content="width=device-width, initial-scale=1">을 넣으세요.' });

  return { finalUrl: page.url, responseMs: page.ms, checks, pageTitle: title, pageDescription: desc };
}
