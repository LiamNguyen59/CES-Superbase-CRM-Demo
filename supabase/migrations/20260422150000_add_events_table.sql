-- =============================================================================
-- Add Events table for Calendar Feature
-- =============================================================================

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  description text,
  start_time  timestamptz not null,
  end_time    timestamptz not null,
  color       text default 'blue',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Indices for performance
create index if not exists events_user_idx on public.events(user_id);
create index if not exists events_time_idx on public.events(start_time, end_time);

-- Trigger for updated_at
drop trigger if exists set_updated_at_on_events on public.events;
create trigger set_updated_at_on_events
  before update on public.events
  for each row execute function public.tg_set_updated_at();

-- RLS Policies
alter table public.events enable row level security;

drop policy if exists "events select own" on public.events;
create policy "events select own"
  on public.events for select
  using (auth.uid() = user_id);

drop policy if exists "events insert own" on public.events;
create policy "events insert own"
  on public.events for insert
  with check (auth.uid() = user_id);

drop policy if exists "events update own" on public.events;
create policy "events update own"
  on public.events for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "events delete own" on public.events;
create policy "events delete own"
  on public.events for delete
  using (auth.uid() = user_id);
