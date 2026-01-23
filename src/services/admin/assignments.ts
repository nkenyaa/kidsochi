import { supabase } from '@/integrations/supabase/client';

// Assign a teacher to a group
export async function assignTeacherToGroup(
  teacherId: string,
  groupId: string,
  isPrimary: boolean = false
): Promise<void> {
  const { error } = await supabase
    .from('teacher_groups')
    .insert({ teacher_id: teacherId, group_id: groupId, is_primary: isPrimary });

  if (error) {
    if (error.code !== '23505') throw error; // Ignore duplicates
  }
}

// Remove a teacher from a group
export async function removeTeacherFromGroup(
  teacherId: string,
  groupId: string
): Promise<void> {
  const { error } = await supabase
    .from('teacher_groups')
    .delete()
    .eq('teacher_id', teacherId)
    .eq('group_id', groupId);

  if (error) throw error;
}

// Get all teacher assignments
export async function getTeacherAssignments(): Promise<{ teacher_id: string; group_id: string; is_primary: boolean }[]> {
  const { data, error } = await supabase
    .from('teacher_groups')
    .select('teacher_id, group_id, is_primary');

  if (error) throw error;
  return data || [];
}

// Assign a child to a group
export async function assignChildToGroup(
  childId: string,
  groupId: string | null
): Promise<void> {
  const { error } = await supabase
    .from('children')
    .update({ group_id: groupId })
    .eq('id', childId);

  if (error) throw error;
}

// Link a parent to a child
export async function linkParentToChild(
  parentId: string,
  childId: string,
  relationship: string = 'parent'
): Promise<void> {
  const { error } = await supabase
    .from('parent_children')
    .insert({ parent_id: parentId, child_id: childId, relationship });

  if (error) {
    if (error.code !== '23505') throw error; // Ignore duplicates
  }
}

// Unlink a parent from a child
export async function unlinkParentFromChild(
  parentId: string,
  childId: string
): Promise<void> {
  const { error } = await supabase
    .from('parent_children')
    .delete()
    .eq('parent_id', parentId)
    .eq('child_id', childId);

  if (error) throw error;
}

// Get all children with their group assignments
export async function getChildrenWithGroups(): Promise<{
  id: string;
  full_name: string;
  group_id: string | null;
  birth_date: string | null;
}[]> {
  const { data, error } = await supabase
    .from('children')
    .select('id, full_name, group_id, birth_date')
    .order('full_name');

  if (error) throw error;
  return data || [];
}

// Get parent-child links
export async function getParentChildLinks(): Promise<{
  parent_id: string;
  child_id: string;
  relationship: string | null;
}[]> {
  const { data, error } = await supabase
    .from('parent_children')
    .select('parent_id, child_id, relationship');

  if (error) throw error;
  return data || [];
}
