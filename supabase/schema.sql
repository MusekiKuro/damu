create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  avatar text check (avatar in ('hacker', 'climber', 'mage', 'ninja')),
  level integer not null default 1,
  xp integer not null default 0,
  coins integer not null default 0,
  finance_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  goal text not null,
  type text not null default 'regular' check (type in ('regular', 'financial', 'detox')),
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  total_steps integer not null check (total_steps between 1 and 30),
  created_at timestamptz not null default now()
);

create table if not exists public.steps (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null references public.quests(id) on delete cascade,
  order_num integer not null,
  title text not null,
  description text not null,
  duration_min integer not null,
  xp_reward integer not null,
  coins_reward integer not null,
  completed_at timestamptz,
  unique (quest_id, order_num)
);

create table if not exists public.activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  date date not null,
  steps_completed integer not null default 0,
  financial_actions integer not null default 0,
  momentum_score double precision not null default 0,
  unique (user_id, date)
);

alter table public.users enable row level security;
alter table public.quests enable row level security;
alter table public.steps enable row level security;
alter table public.activity enable row level security;

create policy "Users can read own profile" on public.users
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can insert own profile" on public.users
  for insert with check (auth.uid() = id);

create policy "Users can read own quests" on public.quests
  for select using (auth.uid() = user_id);

create policy "Users can insert own quests" on public.quests
  for insert with check (auth.uid() = user_id);

create policy "Users can update own quests" on public.quests
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can read own steps" on public.steps
  for select using (
    exists (
      select 1 from public.quests
      where quests.id = steps.quest_id and quests.user_id = auth.uid()
    )
  );

create policy "Users can insert own steps" on public.steps
  for insert with check (
    exists (
      select 1 from public.quests
      where quests.id = steps.quest_id and quests.user_id = auth.uid()
    )
  );

create policy "Users can update own steps" on public.steps
  for update using (
    exists (
      select 1 from public.quests
      where quests.id = steps.quest_id and quests.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.quests
      where quests.id = steps.quest_id and quests.user_id = auth.uid()
    )
  );

create policy "Users can read own activity" on public.activity
  for select using (auth.uid() = user_id);

create policy "Users can insert own activity" on public.activity
  for insert with check (auth.uid() = user_id);

create policy "Users can update own activity" on public.activity
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists quests_user_id_created_at_idx on public.quests(user_id, created_at desc);
create index if not exists steps_quest_id_order_num_idx on public.steps(quest_id, order_num);
create index if not exists activity_user_id_date_idx on public.activity(user_id, date desc);
