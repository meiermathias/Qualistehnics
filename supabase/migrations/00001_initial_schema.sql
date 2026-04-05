-- QualiSthenics - Initial Database Schema

-- ============================================
-- USERS (extends Supabase auth.users)
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  total_points integer default 0,
  points_sets_reps integer default 0,
  points_dynamic integer default 0,
  points_static integer default 0,
  level text default 'Bronze' check (level in ('Bronze', 'Silver', 'Gold', 'Platine', 'Elite', 'Légende')),
  streak_current integer default 0,
  streak_best integer default 0,
  streak_last_date date,
  is_premium boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8)));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================
-- EXERCISES
-- ============================================
create table public.exercises (
  id text primary key,
  name text not null,
  category text not null check (category in ('Sets & Reps', 'Dynamique', 'Statique')),
  difficulty text not null check (difficulty in ('Débutant', 'Intermédiaire', 'Avancé', 'Expert', 'Elite')),
  description text,
  icon text,
  is_premium boolean default false,
  created_at timestamptz default now()
);

-- ============================================
-- TUTORIALS
-- ============================================
create table public.tutorials (
  id uuid default gen_random_uuid() primary key,
  exercise_id text references public.exercises on delete cascade not null,
  title text not null,
  video_url text not null,
  description text,
  tips text[],
  duration_seconds integer,
  is_premium boolean default false,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- ============================================
-- POINT TIERS (seuils de points par exercice)
-- ============================================
create table public.point_tiers (
  id uuid default gen_random_uuid() primary key,
  exercise_id text references public.exercises on delete cascade not null,
  threshold numeric not null, -- reps count or seconds held
  points_awarded integer not null,
  label text -- ex: "10 reps", "5 secondes"
);

-- ============================================
-- PERFORMANCES (soumissions des utilisateurs)
-- ============================================
create table public.performances (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  exercise_id text references public.exercises on delete cascade not null,
  value numeric not null, -- reps count or seconds held
  video_url text,
  ai_score numeric, -- qualité du mouvement (0-100)
  ai_feedback text, -- retour de l'IA
  status text default 'pending' check (status in ('pending', 'validated', 'rejected')),
  points_earned integer default 0,
  created_at timestamptz default now()
);

-- ============================================
-- BADGES
-- ============================================
create table public.badges (
  id text primary key,
  name text not null,
  description text,
  icon text,
  condition_type text not null, -- 'exercise', 'points', 'streak', 'level'
  condition_exercise_id text references public.exercises,
  condition_value numeric not null, -- threshold value
  is_premium boolean default false,
  created_at timestamptz default now()
);

create table public.user_badges (
  user_id uuid references public.profiles on delete cascade,
  badge_id text references public.badges on delete cascade,
  unlocked_at timestamptz default now(),
  primary key (user_id, badge_id)
);

-- ============================================
-- CHALLENGES (défis hebdomadaires)
-- ============================================
create table public.challenges (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  exercise_id text references public.exercises,
  category text check (category in ('Sets & Reps', 'Dynamique', 'Statique')),
  target_value numeric,
  reward_points integer default 0,
  start_date timestamptz not null,
  end_date timestamptz not null,
  created_at timestamptz default now()
);

create table public.challenge_entries (
  id uuid default gen_random_uuid() primary key,
  challenge_id uuid references public.challenges on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  performance_id uuid references public.performances,
  value numeric not null,
  rank integer,
  created_at timestamptz default now(),
  unique (challenge_id, user_id)
);

-- ============================================
-- CHAT
-- ============================================
create table public.channels (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  type text default 'public' check (type in ('public', 'private', 'group')),
  icon text,
  is_premium boolean default false,
  created_at timestamptz default now()
);

create table public.channel_members (
  channel_id uuid references public.channels on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  joined_at timestamptz default now(),
  primary key (channel_id, user_id)
);

create table public.messages (
  id uuid default gen_random_uuid() primary key,
  channel_id uuid references public.channels on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);

-- ============================================
-- SUBSCRIPTIONS
-- ============================================
create table public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  plan text not null check (plan in ('monthly', 'yearly')),
  status text default 'active' check (status in ('active', 'cancelled', 'expired')),
  provider_id text, -- RevenueCat ID
  started_at timestamptz default now(),
  expires_at timestamptz
);

-- ============================================
-- INDEXES
-- ============================================
create index idx_performances_user on public.performances (user_id);
create index idx_performances_exercise on public.performances (exercise_id);
create index idx_performances_status on public.performances (status);
create index idx_messages_channel on public.messages (channel_id, created_at);
create index idx_profiles_points on public.profiles (total_points desc);
create index idx_point_tiers_exercise on public.point_tiers (exercise_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.tutorials enable row level security;
alter table public.performances enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.channels enable row level security;
alter table public.messages enable row level security;

-- Profiles: readable by all, editable by owner
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Exercises & tutorials: readable by all
create policy "Exercises are viewable by everyone" on public.exercises for select using (true);
create policy "Tutorials are viewable by everyone" on public.tutorials for select using (true);

-- Performances: readable by all, insertable by owner
create policy "Performances are viewable by everyone" on public.performances for select using (true);
create policy "Users can insert own performances" on public.performances for insert with check (auth.uid() = user_id);

-- Badges: readable by all
create policy "Badges are viewable by everyone" on public.badges for select using (true);
create policy "User badges are viewable by everyone" on public.user_badges for select using (true);

-- Chat: public channels readable by all, messages insertable by authenticated
create policy "Public channels are viewable" on public.channels for select using (type = 'public' or exists(select 1 from public.channel_members where channel_id = id and user_id = auth.uid()));
create policy "Messages are viewable in joined channels" on public.messages for select using (exists(select 1 from public.channels where id = channel_id and (type = 'public' or exists(select 1 from public.channel_members where channel_id = id and user_id = auth.uid()))));
create policy "Authenticated users can send messages" on public.messages for insert with check (auth.uid() = user_id);
