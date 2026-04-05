-- ============================================
-- FIX RLS: Only show validated performances to others
-- ============================================
drop policy if exists "Performances are viewable by everyone" on public.performances;

create policy "Users can view own performances"
  on public.performances for select
  using (auth.uid() = user_id);

create policy "Validated performances are public"
  on public.performances for select
  using (status = 'validated');

-- ============================================
-- MISSING INDEXES
-- ============================================
create index if not exists idx_performances_created on public.performances (created_at desc);
create index if not exists idx_performances_user_created on public.performances (user_id, created_at desc);
create index if not exists idx_messages_user on public.messages (user_id);
create index if not exists idx_challenge_entries_challenge on public.challenge_entries (challenge_id);
create index if not exists idx_subscriptions_user on public.subscriptions (user_id);

-- ============================================
-- MODERATION: Add report system
-- ============================================
create table if not exists public.reports (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references public.profiles on delete cascade not null,
  reported_user_id uuid references public.profiles on delete cascade,
  message_id uuid references public.messages on delete cascade,
  performance_id uuid references public.performances on delete cascade,
  reason text not null check (reason in ('spam', 'harassment', 'inappropriate', 'cheating', 'other')),
  description text,
  status text default 'pending' check (status in ('pending', 'reviewed', 'resolved')),
  created_at timestamptz default now()
);

alter table public.reports enable row level security;

create policy "Users can create reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

create policy "Users can view own reports"
  on public.reports for select
  using (auth.uid() = reporter_id);

-- Add is_banned column to profiles for moderation
alter table public.profiles add column if not exists is_banned boolean default false;

-- Enable subscriptions RLS
alter table public.subscriptions enable row level security;

create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Users can insert own subscriptions"
  on public.subscriptions for insert
  with check (auth.uid() = user_id);

-- Enable challenge_entries RLS
alter table public.challenge_entries enable row level security;

create policy "Challenge entries are viewable by everyone"
  on public.challenge_entries for select
  using (true);

create policy "Users can insert own challenge entries"
  on public.challenge_entries for insert
  with check (auth.uid() = user_id);

-- Enable point_tiers RLS
alter table public.point_tiers enable row level security;

create policy "Point tiers are viewable by everyone"
  on public.point_tiers for select
  using (true);
