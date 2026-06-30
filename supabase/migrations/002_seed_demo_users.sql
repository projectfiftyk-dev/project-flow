-- Demo users for Week 2 testing (no auth).
-- Run this after 001_matchmaking.sql.
-- Safe to re-run — ON CONFLICT DO NOTHING is idempotent.

insert into users (id, username) values
  ('00000000-0000-0000-0000-000000000001', 'Alice'),
  ('00000000-0000-0000-0000-000000000002', 'Bob'),
  ('00000000-0000-0000-0000-000000000003', 'Carol'),
  ('00000000-0000-0000-0000-000000000004', 'Dave')
on conflict (id) do nothing;
