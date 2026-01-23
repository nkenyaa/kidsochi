-- =====================================================
-- SECURITY FIXES: Block anonymous access to all tables
-- =====================================================

-- Block anonymous access to profiles
CREATE POLICY "Block anonymous access to profiles"
ON public.profiles
FOR ALL
TO anon
USING (false);

-- Block anonymous access to children
CREATE POLICY "Block anonymous access to children"
ON public.children
FOR ALL
TO anon
USING (false);

-- Block anonymous access to audit_log
CREATE POLICY "Block anonymous access to audit_log"
ON public.audit_log
FOR ALL
TO anon
USING (false);

-- Block anonymous access to messages
CREATE POLICY "Block anonymous access to messages"
ON public.messages
FOR ALL
TO anon
USING (false);

-- Block anonymous access to homework_submissions
CREATE POLICY "Block anonymous access to homework_submissions"
ON public.homework_submissions
FOR ALL
TO anon
USING (false);

-- Block anonymous access to notifications
CREATE POLICY "Block anonymous access to notifications"
ON public.notifications
FOR ALL
TO anon
USING (false);

-- Block anonymous access to push_subscriptions
CREATE POLICY "Block anonymous access to push_subscriptions"
ON public.push_subscriptions
FOR ALL
TO anon
USING (false);

-- Block anonymous access to notification_preferences
CREATE POLICY "Block anonymous access to notification_preferences"
ON public.notification_preferences
FOR ALL
TO anon
USING (false);

-- Block anonymous access to photo_consents
CREATE POLICY "Block anonymous access to photo_consents"
ON public.photo_consents
FOR ALL
TO anon
USING (false);

-- Block anonymous access to parent_children
CREATE POLICY "Block anonymous access to parent_children"
ON public.parent_children
FOR ALL
TO anon
USING (false);

-- Block anonymous access to teacher_groups
CREATE POLICY "Block anonymous access to teacher_groups"
ON public.teacher_groups
FOR ALL
TO anon
USING (false);

-- Block anonymous access to user_roles
CREATE POLICY "Block anonymous access to user_roles"
ON public.user_roles
FOR ALL
TO anon
USING (false);

-- Block anonymous access to chat_rooms
CREATE POLICY "Block anonymous access to chat_rooms"
ON public.chat_rooms
FOR ALL
TO anon
USING (false);

-- Block anonymous access to chat_participants
CREATE POLICY "Block anonymous access to chat_participants"
ON public.chat_participants
FOR ALL
TO anon
USING (false);

-- Block anonymous access to homework
CREATE POLICY "Block anonymous access to homework"
ON public.homework
FOR ALL
TO anon
USING (false);

-- Block anonymous access to schedules
CREATE POLICY "Block anonymous access to schedules"
ON public.schedules
FOR ALL
TO anon
USING (false);

-- Block anonymous access to albums
CREATE POLICY "Block anonymous access to albums"
ON public.albums
FOR ALL
TO anon
USING (false);

-- Block anonymous access to album_photos
CREATE POLICY "Block anonymous access to album_photos"
ON public.album_photos
FOR ALL
TO anon
USING (false);