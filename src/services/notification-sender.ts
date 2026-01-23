import { supabase } from '@/integrations/supabase/client';

/**
 * Comprehensive notification sender service
 * Handles both in-app notifications and push notifications
 */

export type NotificationType =
  | 'homework_assigned'
  | 'homework_submitted'
  | 'homework_graded'
  | 'schedule_created'
  | 'schedule_updated'
  | 'schedule_cancelled'
  | 'album_photo_added'
  | 'chat_message'
  | 'news_published';

interface NotificationPayload {
  title: string;
  body: string;
  type: NotificationType;
  data: Record<string, any>;
}

export const notificationSender = {
  /**
   * Send notification to multiple users
   */
  async sendToUsers(
    userIds: string[],
    payload: NotificationPayload
  ): Promise<void> {
    if (userIds.length === 0) return;

    // Create in-app notifications
    const notifications = userIds.map((userId) => ({
      user_id: userId,
      title: payload.title,
      body: payload.body,
      type: payload.type,
      data: payload.data,
    }));

    const { error } = await supabase
      .from('notifications')
      .insert(notifications);

    if (error) {
      console.error('Error creating notifications:', error);
    }

    // Send push notifications (non-blocking)
    this.sendPushNotifications(userIds, payload);
  },

  /**
   * Send push notifications via edge function
   */
  async sendPushNotifications(
    userIds: string[],
    payload: NotificationPayload
  ): Promise<void> {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.access_token) return;

      await supabase.functions.invoke('send-push-notification', {
        body: {
          userIds,
          title: payload.title,
          body: payload.body,
          data: { type: payload.type, ...payload.data },
        },
      });
    } catch (error) {
      console.error('Error sending push notifications:', error);
    }
  },

  /**
   * Get all parent IDs for children in a specific group
   */
  async getParentIdsForGroup(groupId: string): Promise<string[]> {
    const { data: children } = await supabase
      .from('children')
      .select('id')
      .eq('group_id', groupId);

    if (!children || children.length === 0) return [];

    const childIds = children.map((c) => c.id);

    const { data: parentLinks } = await supabase
      .from('parent_children')
      .select('parent_id')
      .in('child_id', childIds);

    if (!parentLinks) return [];

    // Get unique parent IDs
    return [...new Set(parentLinks.map((link) => link.parent_id))];
  },

  /**
   * Get teacher IDs for a specific group
   */
  async getTeacherIdsForGroup(groupId: string): Promise<string[]> {
    const { data: teacherLinks } = await supabase
      .from('teacher_groups')
      .select('teacher_id')
      .eq('group_id', groupId);

    if (!teacherLinks) return [];

    return teacherLinks.map((link) => link.teacher_id);
  },

  /**
   * Get parent IDs for a specific child
   */
  async getParentIdsForChild(childId: string): Promise<string[]> {
    const { data: parentLinks } = await supabase
      .from('parent_children')
      .select('parent_id')
      .eq('child_id', childId);

    if (!parentLinks) return [];

    return parentLinks.map((link) => link.parent_id);
  },

  /**
   * Get all admin user IDs
   */
  async getAdminIds(): Promise<string[]> {
    const { data: adminRoles } = await supabase
      .from('user_roles')
      .select('user_id')
      .in('role', ['admin', 'master']);

    if (!adminRoles) return [];

    return [...new Set(adminRoles.map((r) => r.user_id))];
  },

  // ============ Specific notification methods ============

  /**
   * Notify parents about new homework assignment
   */
  async notifyNewHomework(
    homeworkId: string,
    homeworkTitle: string,
    groupId: string,
    dueDate: Date | null
  ): Promise<void> {
    const parentIds = await this.getParentIdsForGroup(groupId);
    
    const dueDateStr = dueDate
      ? ` (срок: ${dueDate.toLocaleDateString('ru-RU')})`
      : '';

    await this.sendToUsers(parentIds, {
      title: 'Новое домашнее задание',
      body: `Добавлено задание: "${homeworkTitle}"${dueDateStr}`,
      type: 'homework_assigned',
      data: { homeworkId, groupId },
    });
  },

  /**
   * Notify teachers about homework submission
   */
  async notifyHomeworkSubmitted(
    homeworkId: string,
    homeworkTitle: string,
    childId: string,
    childName: string,
    groupId: string
  ): Promise<void> {
    const teacherIds = await this.getTeacherIdsForGroup(groupId);

    await this.sendToUsers(teacherIds, {
      title: 'Новая сдача домашнего задания',
      body: `${childName} сдал(а) работу: "${homeworkTitle}"`,
      type: 'homework_submitted',
      data: { homeworkId, childId, groupId },
    });
  },

  /**
   * Notify parents about graded homework
   */
  async notifyHomeworkGraded(
    submissionId: string,
    homeworkId: string,
    homeworkTitle: string,
    childId: string,
    childName: string,
    grade: string,
    feedback: string | null
  ): Promise<void> {
    const parentIds = await this.getParentIdsForChild(childId);

    await this.sendToUsers(parentIds, {
      title: `Оценка за домашнее задание: ${grade}`,
      body: `${childName} получил(а) оценку "${grade}" за "${homeworkTitle}"`,
      type: 'homework_graded',
      data: { submissionId, homeworkId, childId, grade, feedback },
    });
  },

  /**
   * Notify parents about new schedule event
   */
  async notifyNewScheduleEvent(
    eventId: string,
    eventTitle: string,
    eventType: string,
    startTime: Date,
    groupId: string | null
  ): Promise<void> {
    if (!groupId) return;

    const parentIds = await this.getParentIdsForGroup(groupId);

    const dateStr = startTime.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
    });
    const timeStr = startTime.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

    await this.sendToUsers(parentIds, {
      title: 'Новое событие в расписании',
      body: `${eventTitle} — ${dateStr} в ${timeStr}`,
      type: 'schedule_created',
      data: { eventId, eventType, groupId },
    });
  },

  /**
   * Notify parents about schedule change
   */
  async notifyScheduleUpdated(
    eventId: string,
    eventTitle: string,
    groupId: string | null,
    changeDescription: string
  ): Promise<void> {
    if (!groupId) return;

    const parentIds = await this.getParentIdsForGroup(groupId);

    await this.sendToUsers(parentIds, {
      title: 'Изменение в расписании',
      body: `${eventTitle}: ${changeDescription}`,
      type: 'schedule_updated',
      data: { eventId, groupId },
    });
  },

  /**
   * Notify parents about new photos in album
   */
  async notifyNewAlbumPhotos(
    albumId: string,
    albumTitle: string,
    photoCount: number,
    groupId: string | null
  ): Promise<void> {
    if (!groupId) return;

    const parentIds = await this.getParentIdsForGroup(groupId);

    const photosWord = this.pluralize(photoCount, 'фото', 'фото', 'фото');

    await this.sendToUsers(parentIds, {
      title: 'Новые фотографии',
      body: `В альбом "${albumTitle}" добавлено ${photoCount} ${photosWord}`,
      type: 'album_photo_added',
      data: { albumId, photoCount, groupId },
    });
  },

  /**
   * Helper: pluralize Russian words
   */
  pluralize(count: number, one: string, few: string, many: string): string {
    const mod10 = count % 10;
    const mod100 = count % 100;
    
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  },
};
