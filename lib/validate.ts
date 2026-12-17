import { z } from 'zod';

const urlLike = z
  .string()
  .trim()
  .min(4)
  .max(300)
  .transform((v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`))
  .refine((v) => {
    try {
      return new URL(v).hostname.includes('.');
    } catch {
      return false;
    }
  }, '올바른 웹사이트 주소를 입력해 주세요.');

export const diagnoseSchema = z.object({
  url: urlLike,
  brand: z.string().trim().min(1, '브랜드명을 입력해 주세요.').max(60),
  industry: z.string().trim().max(60).optional().nullable(),
  keywords: z.array(z.string().trim().min(1).max(40)).max(2).default([]),
  sendEmail: z.boolean().default(true),
});

export const applySchema = z.object({
  company: z.string().trim().min(1).max(100),
  website: urlLike,
  industry: z.string().trim().min(1).max(60),
  email: z.string().trim().email().max(200),
  memo: z.string().trim().max(2000).optional().default(''),
  agree: z.literal(true),
  hp: z.string().max(0).optional(), // 스팸봇용 숨은 칸: 값이 있으면 거절
});
