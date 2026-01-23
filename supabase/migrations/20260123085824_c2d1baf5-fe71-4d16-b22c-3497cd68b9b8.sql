-- Create helper function to check if user is master
CREATE OR REPLACE FUNCTION public.is_master(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'master'
  )
$$;

-- Update existing RLS policy for user_roles to allow master full control
DROP POLICY IF EXISTS "Admin can manage roles" ON public.user_roles;

CREATE POLICY "Master can manage all roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'master'::app_role));

-- Admin can view roles but not manage master/admin roles
CREATE POLICY "Admin can view roles"
ON public.user_roles
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Update teacher_groups policy to allow admin management
DROP POLICY IF EXISTS "Admin can manage teacher assignments" ON public.teacher_groups;

CREATE POLICY "Staff can manage teacher assignments"
ON public.teacher_groups
FOR ALL
USING (
  public.has_role(auth.uid(), 'master'::app_role) OR 
  public.has_role(auth.uid(), 'admin'::app_role)
);

-- Update children policy to allow admin to assign groups
DROP POLICY IF EXISTS "Admin can manage children" ON public.children;

CREATE POLICY "Staff can manage children"
ON public.children
FOR ALL
USING (
  public.has_role(auth.uid(), 'master'::app_role) OR 
  public.has_role(auth.uid(), 'admin'::app_role)
);