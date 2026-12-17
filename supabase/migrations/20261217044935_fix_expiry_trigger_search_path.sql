/*
# Pin search_path on expiry trigger function

1. Functions
- `set_item_expires_at`: recreated with `SET search_path = ''` so it cannot be
  hijacked by a role-mutable search_path (security linter finding). Logic is
  unchanged: sets expires_at = created_at + 15 days on insert.

2. Security
- Hardening only; no policy or data changes.
*/

CREATE OR REPLACE FUNCTION set_item_expires_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.expires_at := NEW.created_at + interval '15 days';
  RETURN NEW;
END;
$$;
