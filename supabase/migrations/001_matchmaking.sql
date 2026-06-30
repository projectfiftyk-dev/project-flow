-- ============================================================
-- 001_matchmaking.sql
-- Run once against your Supabase project via the SQL editor
-- or `supabase db push`.
-- ============================================================

-- Seeded manually via seed script or Supabase table editor.
-- No Supabase Auth — id is a plain UUID you generate yourself.
create table if not exists users (
  id        uuid primary key default gen_random_uuid(),
  username  text not null unique,
  created_at timestamptz not null default now()
);

-- One row per match.  Created when the first player queues.
create table if not exists matches (
  id         uuid primary key default gen_random_uuid(),
  mode       text not null check (mode in ('1v1', '1v4')),
  status     text not null default 'waiting'
                  check (status in ('waiting', 'in_progress', 'complete')),
  quiz_id    text not null,      -- maps to local quiz data, no FK needed
  capacity   int  not null       -- 2 for 1v1, 4 for 1v4
                  check (capacity in (2, 4)),
  created_at timestamptz not null default now()
);

-- One row per player slot in a match.
create table if not exists match_participants (
  id           uuid primary key default gen_random_uuid(),
  match_id     uuid not null references matches(id) on delete cascade,
  user_id      uuid not null references users(id),
  score        int,               -- null until the player submits
  submitted_at timestamptz,
  joined_at    timestamptz not null default now(),
  unique (match_id, user_id)
);

-- Index: find open matches fast (used by joinQueue)
create index if not exists idx_matches_mode_status
  on matches (mode, status);

-- Index: fetch all participants for a match
create index if not exists idx_participants_match
  on match_participants (match_id);

-- ── Realtime ────────────────────────────────────────────────
-- Clients subscribe to these two tables filtered by match_id.
alter publication supabase_realtime add table matches;
alter publication supabase_realtime add table match_participants;

-- ── Atomic fill-and-flip function ───────────────────────────
-- Called by joinQueue after inserting a participant row.
-- If the match is now full, flips status to 'in_progress'.
-- Runs inside the same transaction so there is no window where
-- the match is full but still 'waiting'.
create or replace function maybe_start_match(p_match_id uuid)
returns void
language plpgsql
as $$
declare
  v_capacity   int;
  v_count      int;
begin
  select capacity into v_capacity
    from matches
   where id = p_match_id;

  select count(*) into v_count
    from match_participants
   where match_id = p_match_id;

  if v_count >= v_capacity then
    update matches
       set status = 'in_progress'
     where id = p_match_id
       and status = 'waiting';  -- guard: only flip once
  end if;
end;
$$;

-- ── Atomic complete-match function ──────────────────────────
-- Called by submitScore after inserting a score row.
-- Flips match to 'complete' once every participant has scored.
create or replace function maybe_complete_match(p_match_id uuid)
returns void
language plpgsql
as $$
declare
  v_capacity int;
  v_scored   int;
begin
  select capacity into v_capacity
    from matches
   where id = p_match_id;

  select count(*) into v_scored
    from match_participants
   where match_id = p_match_id
     and score is not null;

  if v_scored >= v_capacity then
    update matches
       set status = 'complete'
     where id = p_match_id
       and status = 'in_progress';
  end if;
end;
$$;
