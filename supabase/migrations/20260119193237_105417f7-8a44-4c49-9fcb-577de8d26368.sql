-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('albums', 'albums', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('homework', 'homework', false, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']);

-- ===========================================
-- AVATARS BUCKET POLICIES (public read, user write)
-- ===========================================

-- Anyone can view avatars
CREATE POLICY "Avatars are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Users can upload their own avatar (folder = user_id)
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can update their own avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can delete their own avatar
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- ===========================================
-- ALBUMS BUCKET POLICIES (restricted access)
-- ===========================================

-- Staff can view all album photos
CREATE POLICY "Staff can view album photos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'albums' AND
  public.is_staff(auth.uid())
);

-- Parents can view photos from their children's groups
CREATE POLICY "Parents can view children group photos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'albums' AND
  EXISTS (
    SELECT 1 FROM public.albums a
    JOIN public.children c ON c.group_id = a.group_id
    WHERE c.id IN (SELECT public.get_parent_children(auth.uid()))
    AND (storage.foldername(name))[1] = a.id::text
  )
);

-- Staff can upload album photos
CREATE POLICY "Staff can upload album photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'albums' AND
  public.is_staff(auth.uid())
);

-- Staff can update album photos
CREATE POLICY "Staff can update album photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'albums' AND
  public.is_staff(auth.uid())
);

-- Staff can delete album photos
CREATE POLICY "Staff can delete album photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'albums' AND
  public.is_staff(auth.uid())
);

-- ===========================================
-- HOMEWORK BUCKET POLICIES
-- ===========================================

-- Staff can view all homework attachments
CREATE POLICY "Staff can view homework attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'homework' AND
  public.is_staff(auth.uid())
);

-- Parents can view their children's homework attachments
CREATE POLICY "Parents can view children homework"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'homework' AND
  (
    -- View homework assignments (folder starts with 'assignments/')
    (storage.foldername(name))[1] = 'assignments'
    OR
    -- View own children's submissions
    (storage.foldername(name))[1] = 'submissions' AND
    (storage.foldername(name))[2]::uuid IN (SELECT public.get_parent_children(auth.uid()))
  )
);

-- Staff can upload homework assignments
CREATE POLICY "Staff can upload homework"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'homework' AND
  public.is_staff(auth.uid())
);

-- Parents can upload submissions for their children
CREATE POLICY "Parents can upload submissions"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'homework' AND
  (storage.foldername(name))[1] = 'submissions' AND
  (storage.foldername(name))[2]::uuid IN (SELECT public.get_parent_children(auth.uid()))
);

-- Staff can update homework attachments
CREATE POLICY "Staff can update homework"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'homework' AND
  public.is_staff(auth.uid())
);

-- Staff can delete homework attachments
CREATE POLICY "Staff can delete homework"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'homework' AND
  public.is_staff(auth.uid())
);