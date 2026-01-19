-- Fix security issues: Add authentication requirements to sensitive tables

-- 1. Add policy to require authentication for profiles table
CREATE POLICY "Require authentication for profiles"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- 2. Add policy to require authentication for children table  
CREATE POLICY "Require authentication for children"
  ON public.children
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- 3. Add DELETE policy for notifications so users can manage their inbox
CREATE POLICY "Users can delete own notifications"
  ON public.notifications
  FOR DELETE
  USING (user_id = auth.uid());