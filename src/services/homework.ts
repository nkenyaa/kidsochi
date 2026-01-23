import { supabase } from '@/integrations/supabase/client';
import type { Attachment } from '@/types';

export type { Attachment };

export interface HomeworkItem {
  id: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  groupId: string | null;
  attachments: Attachment[];
  createdBy: string | null;
  createdAt: Date;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  childId: string;
  content: string | null;
  attachments: Attachment[];
  submittedBy: string | null;
  submittedAt: Date;
  grade: string | null;
  feedback: string | null;
  reviewedAt: Date | null;
}

export type HomeworkProgressStatus = 'pending' | 'submitted' | 'graded' | 'overdue';

export interface HomeworkWithProgress extends HomeworkItem {
  progressStatus: HomeworkProgressStatus;
  submission?: HomeworkSubmission;
}

const mapHomeworkRow = (row: any): HomeworkItem => ({
  id: row.id,
  title: row.title,
  description: row.description,
  dueDate: row.due_date ? new Date(row.due_date) : null,
  groupId: row.group_id,
  attachments: (row.attachments as Attachment[]) || [],
  createdBy: row.created_by,
  createdAt: new Date(row.created_at),
});

const mapSubmissionRow = (row: any): HomeworkSubmission => ({
  id: row.id,
  homeworkId: row.homework_id,
  childId: row.child_id,
  content: row.content,
  attachments: (row.attachments as Attachment[]) || [],
  submittedBy: row.submitted_by,
  submittedAt: new Date(row.submitted_at),
  grade: row.grade,
  feedback: row.feedback,
  reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : null,
});

export const homeworkService = {
  async getHomeworkForGroup(groupId: string): Promise<HomeworkItem[]> {
    const { data, error } = await supabase
      .from('homework')
      .select('*')
      .eq('group_id', groupId)
      .order('due_date', { ascending: true });

    if (error) {
      console.error('Error fetching homework:', error);
      return [];
    }

    return (data || []).map(mapHomeworkRow);
  },

  async getHomeworkForTeacher(teacherId: string): Promise<HomeworkItem[]> {
    // Get groups for this teacher first
    const { data: teacherGroups, error: groupsError } = await supabase
      .from('teacher_groups')
      .select('group_id')
      .eq('teacher_id', teacherId);

    if (groupsError) {
      console.error('Error fetching teacher groups:', groupsError);
      return [];
    }

    const groupIds = (teacherGroups || []).map(tg => tg.group_id);
    
    if (groupIds.length === 0) {
      return [];
    }

    const { data, error } = await supabase
      .from('homework')
      .select('*, groups(name)')
      .in('group_id', groupIds)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching homework:', error);
      return [];
    }

    return (data || []).map(mapHomeworkRow);
  },

  async getHomeworkById(id: string): Promise<HomeworkItem | null> {
    const { data, error } = await supabase
      .from('homework')
      .select('*, groups(name)')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching homework:', error);
      return null;
    }

    return mapHomeworkRow(data);
  },

  async getHomeworkWithProgress(groupId: string, childId: string): Promise<HomeworkWithProgress[]> {
    const homework = await this.getHomeworkForGroup(groupId);
    const submissions = await this.getSubmissionsForChild(childId);
    const now = new Date();

    return homework.map((hw) => {
      const submission = submissions.find((s) => s.homeworkId === hw.id);
      let progressStatus: HomeworkProgressStatus = 'pending';

      if (submission) {
        progressStatus = submission.grade ? 'graded' : 'submitted';
      } else if (hw.dueDate && hw.dueDate < now) {
        progressStatus = 'overdue';
      }

      return { ...hw, progressStatus, submission };
    });
  },

  async getSubmissionsForChild(childId: string): Promise<HomeworkSubmission[]> {
    const { data, error } = await supabase
      .from('homework_submissions')
      .select('*')
      .eq('child_id', childId)
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error fetching submissions:', error);
      return [];
    }

    return (data || []).map(mapSubmissionRow);
  },

  async getSubmissionsForHomework(homeworkId: string): Promise<HomeworkSubmission[]> {
    const { data, error } = await supabase
      .from('homework_submissions')
      .select('*')
      .eq('homework_id', homeworkId)
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error fetching submissions:', error);
      return [];
    }

    return (data || []).map(mapSubmissionRow);
  },

  async createHomework(homework: Omit<HomeworkItem, 'id' | 'createdAt'>): Promise<HomeworkItem | null> {
    const { data, error } = await supabase
      .from('homework')
      .insert([{
        title: homework.title,
        description: homework.description,
        due_date: homework.dueDate?.toISOString() || null,
        group_id: homework.groupId,
        attachments: homework.attachments as any,
        created_by: homework.createdBy,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating homework:', error);
      return null;
    }

    return mapHomeworkRow(data);
  },

  async updateHomework(id: string, updates: Partial<HomeworkItem>): Promise<HomeworkItem | null> {
    const updateData: any = {};
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.dueDate !== undefined) updateData.due_date = updates.dueDate?.toISOString() || null;
    if (updates.attachments !== undefined) updateData.attachments = updates.attachments;

    const { data, error } = await supabase
      .from('homework')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating homework:', error);
      return null;
    }

    return mapHomeworkRow(data);
  },

  async deleteHomework(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('homework')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting homework:', error);
      return false;
    }

    return true;
  },

  async submitHomework(
    homeworkId: string,
    childId: string,
    content: string,
    attachments: Attachment[],
    submittedBy: string
  ): Promise<HomeworkSubmission | null> {
    const { data, error } = await supabase
      .from('homework_submissions')
      .insert([{
        homework_id: homeworkId,
        child_id: childId,
        content,
        attachments: attachments as any,
        submitted_by: submittedBy,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error submitting homework:', error);
      return null;
    }

    return mapSubmissionRow(data);
  },

  async gradeSubmission(
    submissionId: string,
    grade: string,
    feedback: string
  ): Promise<HomeworkSubmission | null> {
    // Get submission with child info first
    const { data: submission, error: fetchError } = await supabase
      .from('homework_submissions')
      .select(`
        *,
        children:child_id (
          id,
          full_name
        ),
        homework:homework_id (
          id,
          title
        )
      `)
      .eq('id', submissionId)
      .single();

    if (fetchError || !submission) {
      console.error('Error fetching submission:', fetchError);
      return null;
    }

    // Update the submission with grade
    const { data, error } = await supabase
      .from('homework_submissions')
      .update({
        grade,
        feedback,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', submissionId)
      .select()
      .single();

    if (error) {
      console.error('Error grading submission:', error);
      return null;
    }

    // Get parent(s) of the child
    const childId = submission.child_id;
    const { data: parentLinks } = await supabase
      .from('parent_children')
      .select('parent_id')
      .eq('child_id', childId);

    // Create notifications for all parents
    if (parentLinks && parentLinks.length > 0) {
      const childName = (submission.children as any)?.full_name || 'Ребёнок';
      const homeworkTitle = (submission.homework as any)?.title || 'Домашнее задание';

      const notifications = parentLinks.map((link) => ({
        user_id: link.parent_id,
        title: `Оценка за домашнее задание: ${grade}`,
        body: `${childName} получил(а) оценку "${grade}" за "${homeworkTitle}"`,
        type: 'homework_graded',
        data: {
          submissionId,
          homeworkId: submission.homework_id,
          childId,
          grade,
          feedback,
        },
      }));

      const { error: notifError } = await supabase
        .from('notifications')
        .insert(notifications);

      if (notifError) {
        console.error('Error creating grade notifications:', notifError);
      }

      // Try to send push notifications (non-blocking)
      this.sendGradePushNotifications(parentLinks.map(l => l.parent_id), childName, homeworkTitle, grade);
    }

    return mapSubmissionRow(data);
  },

  async sendGradePushNotifications(
    parentIds: string[],
    childName: string,
    homeworkTitle: string,
    grade: string
  ): Promise<void> {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.access_token) return;

      await supabase.functions.invoke('send-push-notification', {
        body: {
          userIds: parentIds,
          title: `Оценка: ${grade}`,
          body: `${childName} получил(а) оценку за "${homeworkTitle}"`,
          data: { type: 'homework_graded' },
        },
      });
    } catch (error) {
      console.error('Error sending push notifications:', error);
    }
  },
};
