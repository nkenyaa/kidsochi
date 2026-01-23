-- Create invitations table for parent invitations
CREATE TABLE public.parent_invitations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'cancelled')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at TIMESTAMP WITH TIME ZONE,
  accepted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.parent_invitations ENABLE ROW LEVEL SECURITY;

-- Admins and masters can manage all invitations
CREATE POLICY "Admins can manage invitations"
ON public.parent_invitations
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR public.is_master(auth.uid())
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR public.is_master(auth.uid())
);

-- Teachers can view and create invitations for children in their groups
CREATE POLICY "Teachers can view invitations for their group children"
ON public.parent_invitations
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher') AND
  child_id IN (
    SELECT c.id FROM public.children c
    WHERE c.group_id IN (SELECT public.get_teacher_groups(auth.uid()))
  )
);

CREATE POLICY "Teachers can create invitations for their group children"
ON public.parent_invitations
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'teacher') AND
  child_id IN (
    SELECT c.id FROM public.children c
    WHERE c.group_id IN (SELECT public.get_teacher_groups(auth.uid()))
  )
);

-- Add index for faster lookups
CREATE INDEX idx_parent_invitations_email ON public.parent_invitations(email);
CREATE INDEX idx_parent_invitations_token ON public.parent_invitations(token);
CREATE INDEX idx_parent_invitations_child_id ON public.parent_invitations(child_id);
CREATE INDEX idx_parent_invitations_status ON public.parent_invitations(status);