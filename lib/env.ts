/** 서버에서 쓰는 환경변수를 한곳에서 읽습니다. 값이 비어 있으면 해당 기능만 꺼집니다. */
export const env = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || 'https://seekai.kr').replace(/\/$/, ''),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabasePublishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '',

  resendApiKey: process.env.RESEND_API_KEY || '',
  mailFrom: process.env.MAIL_FROM || 'SeekAI <report@seekai.kr>',
  adminEmails: (process.env.ADMIN_EMAILS || 'contact@seekai.kr')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),

  dailyLimit: Number(process.env.DIAGNOSIS_DAILY_LIMIT || 5),

  openaiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-5-mini',
  geminiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-flash-latest',
  perplexityKey: process.env.PERPLEXITY_API_KEY || '',
  perplexityModel: process.env.PERPLEXITY_MODEL || 'sonar',
  anthropicKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-opus-5-5',
};

export const supabaseConfigured = () => Boolean(env.supabaseUrl && env.supabasePublishableKey);
