import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { scheduleService, type ScheduleEvent } from '@/services/schedule';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

export const useScheduleForGroup = (groupId: string | null, startDate: Date, endDate: Date) => {
  return useQuery({
    queryKey: ['schedule', groupId, startDate.toISOString(), endDate.toISOString()],
    queryFn: () => groupId ? scheduleService.getScheduleForGroup(groupId, startDate, endDate) : Promise.resolve([]),
    enabled: !!groupId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useTodaySchedule = (groupId: string | null) => {
  return useQuery({
    queryKey: ['schedule', 'today', groupId],
    queryFn: () => groupId ? scheduleService.getTodaySchedule(groupId) : Promise.resolve([]),
    enabled: !!groupId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useWeekSchedule = (groupId: string | null, date: Date) => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  
  return useQuery({
    queryKey: ['schedule', 'week', groupId, start.toISOString()],
    queryFn: () => groupId ? scheduleService.getScheduleForWeek(groupId, date) : Promise.resolve([]),
    enabled: !!groupId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useMonthSchedule = (groupId: string | null, date: Date) => {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  
  return useQuery({
    queryKey: ['schedule', 'month', groupId, start.toISOString()],
    queryFn: () => groupId ? scheduleService.getScheduleForMonth(groupId, date) : Promise.resolve([]),
    enabled: !!groupId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateScheduleEvent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (event: Omit<ScheduleEvent, 'id' | 'createdAt'>) => 
      scheduleService.createScheduleEvent(event),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
};

export const useUpdateScheduleEvent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ScheduleEvent> }) => 
      scheduleService.updateScheduleEvent(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
};

export const useDeleteScheduleEvent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => scheduleService.deleteScheduleEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
};
