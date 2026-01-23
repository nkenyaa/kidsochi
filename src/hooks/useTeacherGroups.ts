import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface TeacherGroup {
  id: string;
  name: string;
  ageRange: string | null;
  capacity: number | null;
}

export const useTeacherGroups = (teacherId: string | null) => {
  return useQuery({
    queryKey: ['teacher-groups', teacherId],
    queryFn: async (): Promise<TeacherGroup[]> => {
      if (!teacherId) return [];
      
      const { data, error } = await supabase
        .from('teacher_groups')
        .select('group_id, groups(id, name, age_range, capacity)')
        .eq('teacher_id', teacherId);

      if (error) {
        console.error('Error fetching teacher groups:', error);
        return [];
      }

      return (data || [])
        .filter(tg => tg.groups)
        .map(tg => ({
          id: (tg.groups as any).id,
          name: (tg.groups as any).name,
          ageRange: (tg.groups as any).age_range,
          capacity: (tg.groups as any).capacity,
        }));
    },
    enabled: !!teacherId,
    staleTime: 5 * 60 * 1000,
  });
};