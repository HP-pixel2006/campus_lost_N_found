/*
# Add expires_at and enable real-time sync

1. Modified Tables
- `items`: adds `expires_at` (timestamptz), filled automatically by a trigger
  as `created_at + 15 days` on insert. Additive only — no existing data touched.

2. Real-time sync
- Adds `items` and `chat_messages` to the `supabase_realtime` publication so
  all signed-in clients receive instant change notifications (new posts by
  User A appear for User B without refresh).

3. Security
- No policy changes; expires_at is maintained server-side only.
*/

ALTER TABLE items ADD COLUMN IF NOT EXISTS expires_at timestamptz;

CREATE OR REPLACE FUNCTION set_item_expires_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.expires_at := NEW.created_at + interval '15 days';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS items_set_expires_at ON items;
CREATE TRIGGER items_set_expires_at
BEFORE INSERT ON items
FOR EACH ROW
EXECUTE FUNCTION set_item_expires_at();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'items'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE items;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'chat_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
  END IF;
END $$;
