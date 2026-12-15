/*
# Item photos storage bucket

1. Storage
- Creates a public-read bucket `item-photos` for uploaded item images.
- Objects are named `<user_id>/<timestamp>-<filename>` so ownership is
  enforced per folder.

2. Security
- Signed-in users can upload to their own folder, read all photos (feed),
  and delete their own uploads.
- Public read via bucket `public` flag — item photos are intentionally
  shared across the campus feed.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('item-photos', 'item-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated can read item photos" ON storage.objects;
CREATE POLICY "Authenticated can read item photos"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'item-photos');

DROP POLICY IF EXISTS "Users upload own item photos" ON storage.objects;
CREATE POLICY "Users upload own item photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'item-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users delete own item photos" ON storage.objects;
CREATE POLICY "Users delete own item photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'item-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
