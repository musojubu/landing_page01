-- SeekAI 초기 스키마: 자동 진단 기록과 상담 신청서
-- Supabase 대시보드 > SQL Editor에 붙여넣어 실행하거나 `supabase db push`로 적용하세요.

create extension if not exists pgcrypto;

-- 자동 진단
create table if not exists public.diagnoses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  url           text not null,
  brand         text not null,
  industry      text,
  keywords      text[] not null default '{}',
  status        text not null default 'queued' check (status in ('queued', 'running', 'done', 'error')),
  score         int,
  tech_score    int,
  ai_score      int,
  result        jsonb,
  error         text,
  email_to      text,
  email_sent_at timestamptz,
  created_at    timestamptz not null default now(),
  finished_at   timestamptz
);
create index if not exists diagnoses_user_created_idx on public.diagnoses (user_id, created_at desc);

alter table public.diagnoses enable row level security;

-- 본인 진단만 조회할 수 있습니다. 생성·수정은 서버(시크릿 키)에서만 합니다.
drop policy if exists "diagnoses_select_own" on public.diagnoses;
create policy "diagnoses_select_own" on public.diagnoses
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 상담 신청서 (랜딩페이지 하단 폼)
create table if not exists public.applications (
  id          uuid primary key default gen_random_uuid(),
  company     text not null,
  website     text not null,
  industry    text not null,
  email       text not null,
  memo        text,
  user_id     uuid references auth.users (id) on delete set null,
  status      text not null default 'new' check (status in ('new', 'contacted', 'done', 'spam')),
  created_at  timestamptz not null default now()
);
create index if not exists applications_created_idx on public.applications (created_at desc);

-- 정책을 만들지 않으므로 브라우저(공개 키)로는 읽거나 쓸 수 없고, 서버(시크릿 키)만 접근합니다.
alter table public.applications enable row level security;
