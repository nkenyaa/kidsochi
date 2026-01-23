import { supabase } from '@/integrations/supabase/client';

export interface GroupData {
  id: string;
  name: string;
  branch_id: string | null;
  age_range: string | null;
  capacity: number | null;
  created_at: string;
}

export interface BranchData {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  created_at: string;
}

// Fetch all groups
export async function fetchAllGroups(): Promise<GroupData[]> {
  const { data, error } = await supabase
    .from('groups')
    .select('*')
    .order('name');

  if (error) throw error;
  return data || [];
}

// Fetch all branches
export async function fetchAllBranches(): Promise<BranchData[]> {
  const { data, error } = await supabase
    .from('branches')
    .select('*')
    .order('name');

  if (error) throw error;
  return data || [];
}

// Create a new group
export async function createGroup(group: {
  name: string;
  branch_id?: string;
  age_range?: string;
  capacity?: number;
}): Promise<GroupData> {
  const { data, error } = await supabase
    .from('groups')
    .insert(group)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Update a group
export async function updateGroup(
  id: string,
  updates: Partial<{
    name: string;
    branch_id: string | null;
    age_range: string | null;
    capacity: number | null;
  }>
): Promise<void> {
  const { error } = await supabase
    .from('groups')
    .update(updates)
    .eq('id', id);

  if (error) throw error;
}

// Delete a group
export async function deleteGroup(id: string): Promise<void> {
  const { error } = await supabase
    .from('groups')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// Create a new branch
export async function createBranch(branch: {
  name: string;
  address?: string;
  phone?: string;
}): Promise<BranchData> {
  const { data, error } = await supabase
    .from('branches')
    .insert(branch)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Update a branch
export async function updateBranch(
  id: string,
  updates: Partial<{
    name: string;
    address: string | null;
    phone: string | null;
  }>
): Promise<void> {
  const { error } = await supabase
    .from('branches')
    .update(updates)
    .eq('id', id);

  if (error) throw error;
}

// Delete a branch
export async function deleteBranch(id: string): Promise<void> {
  const { error } = await supabase
    .from('branches')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
