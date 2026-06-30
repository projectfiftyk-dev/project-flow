export interface DemoUser {
  id: string;
  username: string;
}

// Must match the rows in supabase/migrations/002_seed_demo_users.sql
export const DEMO_USERS: DemoUser[] = [
  { id: '00000000-0000-0000-0000-000000000001', username: 'Alice' },
  { id: '00000000-0000-0000-0000-000000000002', username: 'Bob' },
  { id: '00000000-0000-0000-0000-000000000003', username: 'Carol' },
  { id: '00000000-0000-0000-0000-000000000004', username: 'Dave' },
];
