/*
# Campus Lost and Found — core tables

1. New Tables
- `profiles` — public-facing user info, one row per signed-up user.
  - `id` (uuid, primary key, matches auth.users id)
  - `name` (text, not null)
  - `student_id` (text, not null, unique)
  - `created_at` (timestamptz)
- `items` — lost/found reports.
  - `id` (uuid, primary key)
  - `type` (text, 'lost' | 'found', not null)
  - `title` (text, not null)
  - `category` (text, not null)
  - `description` (text, not null)
  - `location` (text, not null)
  - `date` (text, ISO date the item was lost/found)
  - `image_url` (text, storage path or URL, may be empty)
  - `status` (text, 'active' | 'resolved', default 'active')
  - `user_id` (uuid, not null, default auth.uid(), references profiles)
  - `user_name` (text, not null — denormalized display name)
  - `created_at` (timestamptz, default now — drives 15-day retention)
- `chat_messages` — private in-app chat tied to one item.
  - `id` (uuid, primary key)
  - `item_id` (uuid, not null, references items)
  - `from_user_id` (uuid, not null, default auth.uid())
  - `from_user_name` (text, not null)
  - `body` (text, not null)
  - `created_at` (timestamptz)

2. Security
- RLS enabled on all three tables.
- Profiles: every authenticated user can read profiles (needed to show poster
  names); a user can insert/update only their own profile row.
- Items: all authenticated users can READ active items (shared feed);
  INSERT/UPDATE/DELETE are owner-scoped via auth.uid().
- Chat messages: participants are anyone signed in who can see the item —
  readable by all authenticated users (the feed is authenticated-only),
  inserts are owner-scoped.
- Grants: SELECT/INSERT/UPDATE/DELETE for authenticated on all tables, per
  policies. No anon policies — the app requires sign-in for writes; anon gets
  no grants since the feed itself requires a signed-in session.
- Storage: separate migration creates the item-photos bucket + policies.

3. Notes
- Owner columns default to auth.uid() so frontend inserts can omit user_id.
- The 15-day expiry is enforced in the app layer (created_at comparison), not
  by a cron, so nothing is ever destroyed automatically.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  student_id text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('lost', 'found')),
  title text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  location text NOT NULL,
  date text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved')),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  user_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  from_user_id uuid NOT NULL DEFAULT auth.uid(),
  from_user_name text NOT NULL DEFAULT '',
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS items_created_at_idx ON items (created_at DESC);
CREATE INDEX IF NOT EXISTS items_type_idx ON items (type);
CREATE INDEX IF NOT EXISTS chat_messages_item_idx ON chat_messages (item_id, created_at);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON chat_messages TO authenticated;

-- Profiles: readable by all signed-in users (poster names in the feed),
-- writable only by the owner.
DROP POLICY IF EXISTS "Authenticated can read profiles" ON profiles;
CREATE POLICY "Authenticated can read profiles"
ON profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Users insert own profile" ON profiles;
CREATE POLICY "Users insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users update own profile" ON profiles;
CREATE POLICY "Users update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Items: shared read feed, owner-scoped writes.
DROP POLICY IF EXISTS "Authenticated can read items" ON items;
CREATE POLICY "Authenticated can read items"
ON items FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Users insert own items" ON items;
CREATE POLICY "Users insert own items"
ON items FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own items" ON items;
CREATE POLICY "Users update own items"
ON items FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own items" ON items;
CREATE POLICY "Users delete own items"
ON items FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Chat: shared read (both participants need the thread), owner-scoped insert.
DROP POLICY IF EXISTS "Authenticated can read chat messages" ON chat_messages;
CREATE POLICY "Authenticated can read chat messages"
ON chat_messages FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Authenticated insert own chat messages" ON chat_messages;
CREATE POLICY "Authenticated insert own chat messages"
ON chat_messages FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = from_user_id);
