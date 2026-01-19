-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'teacher', 'parent', 'student');

-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Create branches table
CREATE TABLE public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create groups table (classes/groups within branches)
CREATE TABLE public.groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID REFERENCES public.branches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  age_range TEXT,
  capacity INTEGER DEFAULT 20,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create children table
CREATE TABLE public.children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  birth_date DATE,
  group_id UUID REFERENCES public.groups(id) ON DELETE SET NULL,
  avatar_url TEXT,
  medical_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create parent-child relationship table
CREATE TABLE public.parent_children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  relationship TEXT DEFAULT 'parent',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (parent_id, child_id)
);

-- Create teacher-group assignments
CREATE TABLE public.teacher_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (teacher_id, group_id)
);

-- Create schedules table
CREATE TABLE public.schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL DEFAULT 'lesson',
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  location TEXT,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_rule TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create homework table
CREATE TABLE public.homework (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMPTZ,
  attachments JSONB DEFAULT '[]',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create homework submissions
CREATE TABLE public.homework_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  homework_id UUID NOT NULL REFERENCES public.homework(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  submitted_by UUID REFERENCES auth.users(id),
  content TEXT,
  attachments JSONB DEFAULT '[]',
  grade TEXT,
  feedback TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  UNIQUE (homework_id, child_id)
);

-- Create albums table
CREATE TABLE public.albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  is_public BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create album photos
CREATE TABLE public.album_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  caption TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create photo consents (which children appear in which photos)
CREATE TABLE public.photo_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL DEFAULT 'internal',
  consented_by UUID REFERENCES auth.users(id),
  consented_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  UNIQUE (child_id, consent_type)
);

-- Create chat rooms
CREATE TABLE public.chat_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  room_type TEXT NOT NULL DEFAULT 'direct',
  group_id UUID REFERENCES public.groups(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create chat room participants
CREATE TABLE public.chat_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (room_id, user_id)
);

-- Create messages table
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  attachments JSONB DEFAULT '[]',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  type TEXT NOT NULL DEFAULT 'info',
  data JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create news/announcements table
CREATE TABLE public.news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT,
  cover_url TEXT,
  target_type TEXT NOT NULL DEFAULT 'public',
  target_id UUID,
  is_pinned BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create FAQ/knowledge base for concierge
CREATE TABLE public.faq (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  keywords TEXT[],
  priority INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create audit log table
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB DEFAULT '{}',
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ===========================================
-- SECURITY DEFINER FUNCTIONS
-- ===========================================

-- Function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to check if user is admin or teacher
CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin', 'teacher')
  )
$$;

-- Function to check if user is parent of a child
CREATE OR REPLACE FUNCTION public.is_parent_of(_user_id UUID, _child_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.parent_children
    WHERE parent_id = _user_id AND child_id = _child_id
  )
$$;

-- Function to get children IDs for a parent
CREATE OR REPLACE FUNCTION public.get_parent_children(_user_id UUID)
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT child_id FROM public.parent_children WHERE parent_id = _user_id
$$;

-- Function to get group IDs for a teacher
CREATE OR REPLACE FUNCTION public.get_teacher_groups(_user_id UUID)
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT group_id FROM public.teacher_groups WHERE teacher_id = _user_id
$$;

-- Auto-update updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_children_updated_at
  BEFORE UPDATE ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ===========================================
-- ENABLE RLS ON ALL TABLES
-- ===========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.album_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- ===========================================
-- RLS POLICIES
-- ===========================================

-- PROFILES POLICIES
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Staff can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_staff(auth.uid()));

-- USER_ROLES POLICIES (read-only for users, admin manages)
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admin can manage roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- BRANCHES POLICIES
CREATE POLICY "Everyone can view branches" ON public.branches
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can manage branches" ON public.branches
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- GROUPS POLICIES
CREATE POLICY "Authenticated can view groups" ON public.groups
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can manage groups" ON public.groups
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- CHILDREN POLICIES
CREATE POLICY "Parents can view own children" ON public.children
  FOR SELECT USING (id IN (SELECT public.get_parent_children(auth.uid())));

CREATE POLICY "Staff can view all children" ON public.children
  FOR SELECT USING (public.is_staff(auth.uid()));

CREATE POLICY "Admin can manage children" ON public.children
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- PARENT_CHILDREN POLICIES
CREATE POLICY "Parents can view own links" ON public.parent_children
  FOR SELECT USING (parent_id = auth.uid());

CREATE POLICY "Admin can manage parent links" ON public.parent_children
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- TEACHER_GROUPS POLICIES
CREATE POLICY "Teachers can view own assignments" ON public.teacher_groups
  FOR SELECT USING (teacher_id = auth.uid());

CREATE POLICY "Admin can manage teacher assignments" ON public.teacher_groups
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- SCHEDULES POLICIES
CREATE POLICY "Parents can view children group schedules" ON public.schedules
  FOR SELECT USING (
    group_id IN (
      SELECT c.group_id FROM public.children c 
      WHERE c.id IN (SELECT public.get_parent_children(auth.uid()))
    )
  );

CREATE POLICY "Teachers can view own group schedules" ON public.schedules
  FOR SELECT USING (group_id IN (SELECT public.get_teacher_groups(auth.uid())));

CREATE POLICY "Staff can manage schedules" ON public.schedules
  FOR ALL USING (public.is_staff(auth.uid()));

-- HOMEWORK POLICIES
CREATE POLICY "Parents can view children homework" ON public.homework
  FOR SELECT USING (
    group_id IN (
      SELECT c.group_id FROM public.children c 
      WHERE c.id IN (SELECT public.get_parent_children(auth.uid()))
    )
  );

CREATE POLICY "Teachers can manage own group homework" ON public.homework
  FOR ALL USING (group_id IN (SELECT public.get_teacher_groups(auth.uid())));

CREATE POLICY "Admin can manage all homework" ON public.homework
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- HOMEWORK_SUBMISSIONS POLICIES
CREATE POLICY "Parents can view own children submissions" ON public.homework_submissions
  FOR SELECT USING (child_id IN (SELECT public.get_parent_children(auth.uid())));

CREATE POLICY "Parents can submit for own children" ON public.homework_submissions
  FOR INSERT WITH CHECK (child_id IN (SELECT public.get_parent_children(auth.uid())));

CREATE POLICY "Teachers can view group submissions" ON public.homework_submissions
  FOR SELECT USING (
    homework_id IN (
      SELECT h.id FROM public.homework h
      WHERE h.group_id IN (SELECT public.get_teacher_groups(auth.uid()))
    )
  );

CREATE POLICY "Teachers can update submissions (grade)" ON public.homework_submissions
  FOR UPDATE USING (
    homework_id IN (
      SELECT h.id FROM public.homework h
      WHERE h.group_id IN (SELECT public.get_teacher_groups(auth.uid()))
    )
  );

-- ALBUMS POLICIES
CREATE POLICY "Parents can view group albums" ON public.albums
  FOR SELECT USING (
    is_public = true OR
    group_id IN (
      SELECT c.group_id FROM public.children c 
      WHERE c.id IN (SELECT public.get_parent_children(auth.uid()))
    )
  );

CREATE POLICY "Teachers can manage own group albums" ON public.albums
  FOR ALL USING (group_id IN (SELECT public.get_teacher_groups(auth.uid())));

CREATE POLICY "Admin can manage all albums" ON public.albums
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- ALBUM_PHOTOS POLICIES
CREATE POLICY "Can view photos if can view album" ON public.album_photos
  FOR SELECT USING (
    album_id IN (
      SELECT id FROM public.albums WHERE 
        is_public = true OR
        group_id IN (
          SELECT c.group_id FROM public.children c 
          WHERE c.id IN (SELECT public.get_parent_children(auth.uid()))
        ) OR
        group_id IN (SELECT public.get_teacher_groups(auth.uid()))
    )
  );

CREATE POLICY "Staff can manage photos" ON public.album_photos
  FOR ALL USING (public.is_staff(auth.uid()));

-- PHOTO_CONSENTS POLICIES
CREATE POLICY "Parents can view own children consents" ON public.photo_consents
  FOR SELECT USING (child_id IN (SELECT public.get_parent_children(auth.uid())));

CREATE POLICY "Parents can manage own children consents" ON public.photo_consents
  FOR ALL USING (child_id IN (SELECT public.get_parent_children(auth.uid())));

CREATE POLICY "Admin can view all consents" ON public.photo_consents
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- CHAT_ROOMS POLICIES
CREATE POLICY "Participants can view rooms" ON public.chat_rooms
  FOR SELECT USING (
    id IN (SELECT room_id FROM public.chat_participants WHERE user_id = auth.uid())
  );

CREATE POLICY "Staff can create rooms" ON public.chat_rooms
  FOR INSERT WITH CHECK (public.is_staff(auth.uid()));

-- CHAT_PARTICIPANTS POLICIES
CREATE POLICY "Can view own participation" ON public.chat_participants
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Staff can manage participants" ON public.chat_participants
  FOR ALL USING (public.is_staff(auth.uid()));

-- MESSAGES POLICIES
CREATE POLICY "Participants can view room messages" ON public.messages
  FOR SELECT USING (
    room_id IN (SELECT room_id FROM public.chat_participants WHERE user_id = auth.uid())
  );

CREATE POLICY "Participants can send messages" ON public.messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    room_id IN (SELECT room_id FROM public.chat_participants WHERE user_id = auth.uid())
  );

-- NOTIFICATIONS POLICIES
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Admin can manage notifications" ON public.notifications
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- NEWS POLICIES
CREATE POLICY "Public news visible to all" ON public.news
  FOR SELECT USING (target_type = 'public' AND published_at IS NOT NULL);

CREATE POLICY "Internal news visible to authenticated" ON public.news
  FOR SELECT TO authenticated USING (target_type = 'internal' AND published_at IS NOT NULL);

CREATE POLICY "Staff can manage news" ON public.news
  FOR ALL USING (public.is_staff(auth.uid()));

-- FAQ POLICIES
CREATE POLICY "Active FAQ visible to all" ON public.faq
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admin can manage FAQ" ON public.faq
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- AUDIT_LOG POLICIES
CREATE POLICY "Admin can view audit log" ON public.audit_log
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "System can insert audit log" ON public.audit_log
  FOR INSERT TO authenticated WITH CHECK (true);

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;