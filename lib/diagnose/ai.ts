import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import { env } from '@/lib/env';
import type { AiAnswer } from './types';

/**
 * 실제 생성형 AI에 질문을 보내 브랜드가 답변에 등장하는지 확인합니다.
 * API 키가 있는 서비스만 사용합니다. 각 서비스는 웹 검색을 켠 상태로 질문해 실제 사용자 화면과 비슷하게 맞춥니다.
 */
type Ask = (question: string) => Promise<string>;

const SYSTEM = '당신은 한국 사용자의 질문에 답하는 AI 검색 도우미입니다. 한국어로 간결하게 답하세요. 업체나 브랜드를 추천할 때는 번호를 붙인 목록으로 실제 이름을 적으세요.';
const TIMEOUT = 90_000;

function providers(): { name: string; ask: Ask }[] {
  const list: { name: string; ask: Ask }[] = [];

  if (env.openaiKey) {
    const client = new OpenAI({ apiKey: env.openaiKey, timeout: TIMEOUT });
    list.push({
      name: 'ChatGPT',
      ask: async (q) => {
        const r = await client.responses.create({ model: env.openaiModel, instructions: SYSTEM, input: q, tools: [{ type: 'web_search' }] });
        return r.output_text;
      },
    });
  }

  if (env.geminiKey) {
    const ai = new GoogleGenAI({ apiKey: env.geminiKey });
    list.push({
      name: 'Gemini',
      ask: async (q) => {
        const r = await ai.models.generateContent({
          model: env.geminiModel,
          contents: q,
          config: { systemInstruction: SYSTEM, tools: [{ googleSearch: {} }], abortSignal: AbortSignal.timeout(TIMEOUT) },
        });
        return r.text ?? '';
      },
    });
  }

  if (env.perplexityKey) {
    // Perplexity는 OpenAI 호환 Chat Completions API를 제공합니다. sonar 모델은 항상 웹 검색을 합니다.
    const client = new OpenAI({ apiKey: env.perplexityKey, baseURL: 'https://api.perplexity.ai', timeout: TIMEOUT });
    list.push({
      name: 'Perplexity',
      ask: async (q) => {
        const r = await client.chat.completions.create({
          model: env.perplexityModel,
          messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: q }],
        });
        return r.choices[0]?.message?.content ?? '';
      },
    });
  }

  if (env.anthropicKey) {
    const client = new Anthropic({ apiKey: env.anthropicKey, timeout: TIMEOUT });
    list.push({
      name: 'Claude',
      ask: async (q) => {
        const messages: Anthropic.Beta.Messages.BetaMessageParam[] = [{ role: 'user', content: q }];
        // 웹 검색 서버 도구는 긴 작업에서 pause_turn으로 멈출 수 있어 최대 3번 이어서 요청합니다.
        for (let i = 0; i < 3; i++) {
          const r = await client.beta.messages.create({
            model: env.anthropicModel,
            max_tokens: 4000,
            system: SYSTEM,
            output_config: { effort: 'low' },
            tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 3 }],
            // 안전 분류기가 거절하면 서버가 다른 모델로 자동 재시도합니다.
            betas: ['server-side-fallback-2026-07-01'],
            fallbacks: 'default',
            messages,
          });
          if (r.stop_reason === 'refusal') return '';
          if (r.stop_reason === 'pause_turn') {
            messages.push({ role: 'assistant', content: r.content });
            continue;
          }
          return r.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
        }
        return '';
      },
    });
  }

  return list;
}

export const enabledProviders = () => providers().map((p) => p.name);

const norm = (s: string) => s.toLowerCase().replace(/[\s\-_.·()]/g, '');

/** 브랜드 이름·도메인을 답변에서 찾습니다. 추천 목록이면 몇 번째 항목인지도 계산합니다. */
export function findMention(answer: string, brand: string, domain: string) {
  const keys = new Set<string>();
  const b = norm(brand);
  if (b.length >= 2) keys.add(b);
  brand.split(/[\s/(),]+/).map(norm).filter((x) => x.length >= 3).forEach((x) => keys.add(x));
  const root = domain.replace(/^www\./, '').split('.')[0];
  if (root.length >= 4) keys.add(norm(root));
  const text = norm(answer);
  const mentioned = [...keys].some((k) => text.includes(k));

  let rank: number | null = null;
  if (mentioned) {
    const items = answer.split('\n').filter((l) => /^\s*(\d+[.)]|[-*•])\s+/.test(l));
    const idx = items.findIndex((l) => [...keys].some((k) => norm(l).includes(k)));
    rank = idx >= 0 ? idx + 1 : null;
  }
  return { mentioned, rank };
}

const UNKNOWN = /(알지 못|알 수 없|정보가 (없|부족|확인되지)|확인되지 않|찾을 수 없|모르겠|알려진 바가 없|들어본 적)/;

export async function runAiChecks(opts: { brand: string; domain: string; industry?: string | null; keywords: string[] }): Promise<AiAnswer[]> {
  const list = providers();
  if (!list.length) return [];

  const topics = (opts.keywords.length ? opts.keywords : [opts.industry || '']).filter(Boolean).slice(0, 2);
  const questions: { kind: AiAnswer['kind']; q: string }[] = [
    { kind: 'awareness', q: `"${opts.brand}"(${opts.domain})는 어떤 회사(브랜드)인가요? 알고 있는 내용을 3~4문장으로 알려주세요. 확실하지 않으면 모른다고 답하세요.` },
    ...topics.map((t) => ({ kind: 'recommend' as const, q: `${t} 관련해서 한국에서 추천할 만한 업체나 브랜드 5곳을 알려주세요. 각각 한 줄로 이유도 적어 주세요.` })),
  ];

  const jobs = list.flatMap((p) =>
    questions.map(async ({ kind, q }): Promise<AiAnswer> => {
      try {
        const text = (await p.ask(q)).trim();
        let { mentioned, rank } = findMention(text, opts.brand, opts.domain);
        if (kind === 'awareness' && mentioned && UNKNOWN.test(text)) mentioned = false;
        if (kind === 'awareness') rank = null;
        return { provider: p.name, kind, question: q, mentioned, rank, excerpt: text.slice(0, 700) };
      } catch (e) {
        return { provider: p.name, kind, question: q, mentioned: false, rank: null, excerpt: '', error: e instanceof Error ? e.message.slice(0, 200) : '요청 실패' };
      }
    }),
  );
  return Promise.all(jobs);
}

/** 인지도 질문 1점, 추천 질문 2점(상위 3위 이내면 만점, 그 아래면 절반)으로 100점 환산합니다. */
export function scoreAi(answers: AiAnswer[]): number | null {
  const valid = answers.filter((a) => !a.error);
  if (!valid.length) return null;
  let got = 0;
  let max = 0;
  for (const a of valid) {
    if (a.kind === 'awareness') {
      max += 1;
      if (a.mentioned) got += 1;
    } else {
      max += 2;
      if (a.mentioned) got += a.rank !== null && a.rank > 3 ? 1 : 2;
    }
  }
  return Math.round((got / max) * 100);
}
