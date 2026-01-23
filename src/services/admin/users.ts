import { supabase } from '@/integrations/supabase/client';
import type { UserRole } from '@/types';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

export interface AdminUserData {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  roles: AppRole[];
}

// Fetch all users with their roles
export async function fetchAllUsers(): Promise<AdminUserData[]> {
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (profilesError) throw profilesError;
  if (!profiles) return [];

  const { data: roles, error: rolesError } = await supabase
    .from('user_roles')
    .select('user_id, role');

  if (rolesError) throw rolesError;

  // Group roles by user_id
  const rolesByUser = (roles || []).reduce<Record<string, AppRole[]>>((acc, r) => {
    if (!acc[r.user_id]) acc[r.user_id] = [];
    acc[r.user_id].push(r.role);
    return acc;
  }, {});

  return profiles.map(p => ({
    id: p.id,
    email: p.email,
    full_name: p.full_name,
    avatar_url: p.avatar_url,
    phone: p.phone,
    created_at: p.created_at,
    roles: rolesByUser[p.id] || ['parent'],
  }));
}

// Assign a role to a user
export async function assignRole(userId: string, role: AppRole): Promise<void> {
  const { error } = await supabase
    .from('user_roles')
    .insert({ user_id: userId, role });

  if (error) {
    // Ignore duplicate key errors
    if (error.code !== '23505') throw error;
  }
}

// Remove a role from a user
export async function removeRole(userId: string, role: AppRole): Promise<void> {
  const { error } = await supabase
    .from('user_roles')
    .delete()
    .eq('user_id', userId)
    .eq('role', role);

  if (error) throw error;
}

// Get user's roles
export async function getUserRoles(userId: string): Promise<AppRole[]> {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId);

  if (error) throw error;
  return data?.map(r => r.role) || [];
}
