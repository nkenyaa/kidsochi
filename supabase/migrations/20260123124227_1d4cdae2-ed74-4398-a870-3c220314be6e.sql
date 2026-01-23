-- Enable realtime for registration monitoring tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.parent_children;
ALTER PUBLICATION supabase_realtime ADD TABLE public.parent_invitations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_roles;