import 'server-only';
import dns from 'node:dns';
import ipaddr from 'ipaddr.js';
import { Agent, fetch as undiciFetch } from 'undici';

/**
 * 사용자가 입력한 URL을 안전하게 가져옵니다.
 * - http/https, 기본 포트만 허용
 * - 사설망·루프백·메타데이터 주소로 연결되지 않도록 DNS 조회 결과를 검사 (연결 시점에 검사하므로 DNS 리바인딩도 막습니다)
 * - 리디렉션은 직접 따라가며 매번 검사, 크기·시간 제한
 */
const MAX_BYTES = 3 * 1024 * 1024;
const TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 5;
export const USER_AGENT = 'Mozilla/5.0 (compatible; SeekAI-Diagnosis/1.0; +https://seekai.kr)';

export class FetchBlockedError extends Error {}

function isPublicIp(address: string) {
  try {
    let ip = ipaddr.parse(address);
    if (ip.kind() === 'ipv6' && (ip as ipaddr.IPv6).isIPv4MappedAddress()) {
      ip = (ip as ipaddr.IPv6).toIPv4Address();
    }
    return ip.range() === 'unicast';
  } catch {
    return false;
  }
}

const agent = new Agent({
  connect: {
    lookup(hostname, options, callback) {
      dns.lookup(hostname, { all: true }, (err, addresses) => {
        if (err) return callback(err, '', 0);
        const ok = addresses.filter((a) => isPublicIp(a.address));
        if (!ok.length) return callback(new FetchBlockedError(`허용되지 않는 주소입니다: ${hostname}`), '', 0);
        if ((options as { all?: boolean }).all) return (callback as unknown as (e: null, a: typeof ok) => void)(null, ok);
        callback(null, ok[0].address, ok[0].family);
      });
    },
  },
  headersTimeout: TIMEOUT_MS,
  bodyTimeout: TIMEOUT_MS,
});

export function normalizeUrl(input: string): URL {
  let v = input.trim();
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
  const u = new URL(v);
  if (!['http:', 'https:'].includes(u.protocol)) throw new FetchBlockedError('http/https 주소만 진단할 수 있습니다.');
  if (u.port && !['80', '443'].includes(u.port)) throw new FetchBlockedError('기본 포트(80/443)만 진단할 수 있습니다.');
  if (u.username || u.password) throw new FetchBlockedError('계정 정보가 포함된 주소는 진단할 수 없습니다.');
  if (!u.hostname.includes('.') || /^(localhost|.*\.local|.*\.internal)$/i.test(u.hostname)) {
    throw new FetchBlockedError('공개 웹사이트 주소를 입력해 주세요.');
  }
  if (ipaddr.isValid(u.hostname.replace(/^\[|\]$/g, '')) && !isPublicIp(u.hostname.replace(/^\[|\]$/g, ''))) {
    throw new FetchBlockedError('허용되지 않는 주소입니다.');
  }
  u.hash = '';
  return u;
}

export interface FetchResult {
  url: string; // 최종 URL (리디렉션 후)
  status: number;
  headers: Record<string, string>;
  body: string;
  ms: number;
  redirects: string[];
}

export async function safeFetch(input: string | URL, accept = 'text/html,*/*;q=0.8'): Promise<FetchResult> {
  let url = typeof input === 'string' ? normalizeUrl(input) : input;
  const redirects: string[] = [];
  const started = Date.now();
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const res = await undiciFetch(url, {
      dispatcher: agent,
      redirect: 'manual',
      headers: { 'user-agent': USER_AGENT, accept, 'accept-language': 'ko-KR,ko;q=0.9,en;q=0.6' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      await res.body?.cancel();
      const next = normalizeUrl(new URL(res.headers.get('location')!, url).toString());
      redirects.push(next.toString());
      url = next;
      continue;
    }
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_BYTES) {
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
    }
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => (headers[k] = v));
    return {
      url: url.toString(),
      status: res.status,
      headers,
      body: new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks)),
      ms: Date.now() - started,
      redirects,
    };
  }
  throw new FetchBlockedError('리디렉션이 너무 많습니다.');
}
