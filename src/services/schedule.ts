import { supabase } from '@/integrations/supabase/client';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

export interface ScheduleEvent {
  id: string;
  title: string;
  description: string | null;
  startTime: Date;
  endTime: Date;
  location: string | null;
  eventType: string;
  groupId: string | null;
  isRecurring: boolean;
  recurrenceRule: string | null;
  createdBy: string | null;
  createdAt: Date;
}

const mapScheduleRow = (row: any): ScheduleEvent => ({
  id: row.id,
  title: row.title,
  description: row.description,
  startTime: new Date(row.start_time),
  endTime: new Date(row.end_time),
  location: row.location,
  eventType: row.event_type,
  groupId: row.group_id,
  isRecurring: row.is_recurring || false,
  recurrenceRule: row.recurrence_rule,
  createdBy: row.created_by,
  createdAt: new Date(row.created_at),
});

export const scheduleService = {
  async getScheduleForGroup(groupId: string, startDate: Date, endDate: Date): Promise<ScheduleEvent[]> {
    const { data, error } = await supabase
      .from('schedules')
      .select('*')
      .eq('group_id', groupId)
      .gte('start_time', startDate.toISOString())
      .lte('start_time', endDate.toISOString())
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Error fetching schedule:', error);
      return [];
    }

    return (data || []).map(mapScheduleRow);
  },

  async getScheduleForDay(groupId: string, date: Date): Promise<ScheduleEvent[]> {
    return this.getScheduleForGroup(groupId, startOfDay(date), endOfDay(date));
  },

  async getScheduleForWeek(groupId: string, date: Date): Promise<ScheduleEvent[]> {
    return this.getScheduleForGroup(
      groupId,
      startOfWeek(date, { weekStartsOn: 1 }),
      endOfWeek(date, { weekStartsOn: 1 })
    );
  },

  async getScheduleForMonth(groupId: string, date: Date): Promise<ScheduleEvent[]> {
    return this.getScheduleForGroup(groupId, startOfMonth(date), endOfMonth(date));
  },

  async getTodaySchedule(groupId: string): Promise<ScheduleEvent[]> {
    return this.getScheduleForDay(groupId, new Date());
  },

  async createScheduleEvent(event: Omit<ScheduleEvent, 'id' | 'createdAt'>): Promise<ScheduleEvent | null> {
    const { data, error } = await supabase
      .from('schedules')
      .insert({
        title: event.title,
        description: event.description,
        start_time: event.startTime.toISOString(),
        end_time: event.endTime.toISOString(),
        location: event.location,
        event_type: event.eventType,
        group_id: event.groupId,
        is_recurring: event.isRecurring,
        recurrence_rule: event.recurrenceRule,
        created_by: event.createdBy,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating schedule event:', error);
      return null;
    }

    const created = mapScheduleRow(data);

    // Notify parents about new schedule event
    if (created.groupId) {
      import('./notification-sender').then(({ notificationSender }) => {
        notificationSender.notifyNewScheduleEvent(
          created.id,
          created.title,
          created.eventType,
          created.startTime,
          created.groupId
        );
      });
    }

    return created;
  },

  async updateScheduleEvent(id: string, updates: Partial<ScheduleEvent>): Promise<ScheduleEvent | null> {
    const updateData: any = {};
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.startTime !== undefined) updateData.start_time = updates.startTime.toISOString();
    if (updates.endTime !== undefined) updateData.end_time = updates.endTime.toISOString();
    if (updates.location !== undefined) updateData.location = updates.location;
    if (updates.eventType !== undefined) updateData.event_type = updates.eventType;
    if (updates.isRecurring !== undefined) updateData.is_recurring = updates.isRecurring;
    if (updates.recurrenceRule !== undefined) updateData.recurrence_rule = updates.recurrenceRule;

    const { data, error } = await supabase
      .from('schedules')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating schedule event:', error);
      return null;
    }

    return mapScheduleRow(data);
  },

  async deleteScheduleEvent(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('schedules')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting schedule event:', error);
      return false;
    }

    return true;
  },
};
