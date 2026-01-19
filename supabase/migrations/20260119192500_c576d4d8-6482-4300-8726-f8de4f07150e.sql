-- Fix 1: Set search_path on update_updated_at function
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Fix 2: Replace overly permissive audit_log INSERT policy with proper check
DROP POLICY IF EXISTS "System can insert audit log" ON public.audit_log;

CREATE POLICY "Authenticated users can insert own audit entries" ON public.audit_log
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());