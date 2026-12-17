export type CheckStatus = 'pass' | 'warn' | 'fail';
export type Category = 'crawl' | 'structure' | 'content';

export const CATEGORY_LABEL: Record<Category, string> = {
  crawl: 'AI 크롤링·접근성',
  structure: '구조화 데이터',
  content: '메타·콘텐츠',
};

export interface Check {
  id: string;
  category: Category;
  label: string;
  status: CheckStatus;
  points: number;
  max: number;
  detail: string;
  fix?: string;
}

export interface AiAnswer {
  provider: string; // ChatGPT, Gemini, Perplexity, Claude
  kind: 'awareness' | 'recommend';
  question: string;
  mentioned: boolean;
  rank: number | null; // 추천 목록에서 몇 번째로 나왔는지 (모르면 null)
  excerpt: string;
  error?: string;
}

export interface DiagnosisResult {
  finalUrl: string;
  fetchedAt: string;
  responseMs: number;
  techScore: number;
  aiScore: number | null;
  score: number;
  categories: { id: Category; label: string; points: number; max: number }[];
  checks: Check[];
  ai: { providers: string[]; answers: AiAnswer[]; mentionRate: number | null };
  priorities: { label: string; fix: string; lost: number }[];
}
