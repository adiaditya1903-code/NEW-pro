-- Optional Supabase / PostgreSQL schema for centralized `user_details` & `game_scores` storage
-- Keeps private registration details (`user_details`) strictly separate from public leaderboard scores.

create table if not exists public.user_details (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(trim(nickname)) between 1 and 50),
  phone_number text null,
  created_at timestamptz not null default now()
);

create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  game_id text not null check (game_id in ('code-detective', 'mind-maze', 'cyber-security')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  score integer not null check (score >= 0 and score <= 10000),
  max_score integer not null check (max_score > 0 and max_score <= 10000),
  progress_pct integer not null check (progress_pct >= 0 and progress_pct <= 100),
  completed boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.user_details enable row level security;
alter table public.game_scores enable row level security;

drop policy if exists "Allow anonymous visitor insert" on public.user_details;
create policy "Allow anonymous visitor insert"
  on public.user_details
  for insert
  to anon
  with check (
    nickname ~ '^[A-Za-z][A-Za-z ''-]*$'
    and (phone_number is null or phone_number ~ '^(\+91)?[6-9][0-9]{9}$')
  );

drop policy if exists "Restrict read to authenticated admins" on public.user_details;
create policy "Restrict read to authenticated admins"
  on public.user_details
  for select
  to authenticated
  using ((auth.jwt() ->> 'role') = 'admin');
