-- =====================================================
-- SECURITY FIXES: Tightening RLS policies
-- =====================================================

-- 1. FIX: Remove overly permissive "Require authentication for profiles" policy
-- This was allowing any authenticated user to see all profiles
DROP POLICY IF EXISTS "Require authentication for profiles" ON public.profiles;

-- 2. FIX: Remove overly permissive "Require authentication for children" policy
-- This was exposing medical_notes to all authenticated users
DROP POLICY IF EXISTS "Require authentication for children" ON public.children;

-- 3. FIX: Add policy for parents to view teacher profiles in their children's groups
-- This allows parents to see who teaches their children
CREATE POLICY "Parents can view teachers of their children groups"
ON public.profiles
FOR SELECT
USING (
  id IN (
    SELECT tg.teacher_id 
    FROM teacher_groups tg 
    WHERE tg.group_id IN (
      SELECT c.group_id 
      FROM children c 
      WHERE c.id IN (SELECT get_parent_children(auth.uid()))
    )
  )
);

-- 4. FIX: Teachers can view profiles of parents in their groups
CREATE POLICY "Teachers can view parent profiles in their groups"
ON public.profiles
FOR SELECT
USING (
  id IN (
    SELECT pc.parent_id
    FROM parent_children pc
    JOIN children c ON c.id = pc.child_id
    WHERE c.group_id IN (SELECT get_teacher_groups(auth.uid()))
  )
);

-- 5. FIX: Restrict audit_log INSERT to only system operations via edge functions
-- Remove the permissive policy that allowed any user to insert
DROP POLICY IF EXISTS "Authenticated users can insert own audit entries" ON public.audit_log;

-- Allow only staff to insert audit entries (edge functions use service role)
CREATE POLICY "Staff can insert audit entries"
ON public.audit_log
FOR INSERT
WITH CHECK (is_staff(auth.uid()));

-- 6. FIX: Groups should be visible based on role, not to all authenticated
DROP POLICY IF EXISTS "Authenticated can view groups" ON public.groups;

-- Parents can see groups their children are in
CREATE POLICY "Parents can view their children groups"
ON public.groups
FOR SELECT
USING (
  id IN (
    SELECT c.group_id 
    FROM children c 
    WHERE c.id IN (SELECT get_parent_children(auth.uid()))
  )
);

-- Teachers can see their assigned groups
CREATE POLICY "Teachers can view assigned groups"
ON public.groups
FOR SELECT
USING (
  id IN (SELECT get_teacher_groups(auth.uid()))
);

-- Staff can see all groups
CREATE POLICY "Staff can view all groups"
ON public.groups
FOR SELECT
USING (is_staff(auth.uid()));