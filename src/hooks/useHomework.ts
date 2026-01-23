import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { homeworkService, type HomeworkItem, type HomeworkSubmission, type Attachment } from '@/services/homework';

export const useHomeworkForGroup = (groupId: string | null) => {
  return useQuery({
    queryKey: ['homework', 'group', groupId],
    queryFn: () => groupId ? homeworkService.getHomeworkForGroup(groupId) : Promise.resolve([]),
    enabled: !!groupId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useHomeworkForTeacher = (teacherId: string | null) => {
  return useQuery({
    queryKey: ['homework', 'teacher', teacherId],
    queryFn: () => teacherId ? homeworkService.getHomeworkForTeacher(teacherId) : Promise.resolve([]),
    enabled: !!teacherId,
    staleTime: 2 * 60 * 1000,
  });
};

export const useHomeworkById = (homeworkId: string | null) => {
  return useQuery({
    queryKey: ['homework', 'detail', homeworkId],
    queryFn: () => homeworkId ? homeworkService.getHomeworkById(homeworkId) : Promise.resolve(null),
    enabled: !!homeworkId,
    staleTime: 2 * 60 * 1000,
  });
};

export const useHomeworkWithProgress = (groupId: string | null, childId: string | null) => {
  return useQuery({
    queryKey: ['homework', 'progress', groupId, childId],
    queryFn: () => (groupId && childId) 
      ? homeworkService.getHomeworkWithProgress(groupId, childId) 
      : Promise.resolve([]),
    enabled: !!groupId && !!childId,
    staleTime: 2 * 60 * 1000,
  });
};

export const useSubmissionsForHomework = (homeworkId: string | null) => {
  return useQuery({
    queryKey: ['homework', 'submissions', homeworkId],
    queryFn: () => homeworkId ? homeworkService.getSubmissionsForHomework(homeworkId) : Promise.resolve([]),
    enabled: !!homeworkId,
    staleTime: 1 * 60 * 1000,
  });
};

export const useCreateHomework = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (homework: Omit<HomeworkItem, 'id' | 'createdAt'>) => 
      homeworkService.createHomework(homework),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });
};

export const useUpdateHomework = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<HomeworkItem> }) => 
      homeworkService.updateHomework(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });
};

export const useDeleteHomework = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => homeworkService.deleteHomework(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });
};

export const useSubmitHomework = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({
      homeworkId,
      childId,
      content,
      attachments,
      submittedBy,
    }: {
      homeworkId: string;
      childId: string;
      content: string;
      attachments: Attachment[];
      submittedBy: string;
    }) => homeworkService.submitHomework(homeworkId, childId, content, attachments, submittedBy),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });
};

export const useGradeSubmission = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({
      submissionId,
      grade,
      feedback,
    }: {
      submissionId: string;
      grade: string;
      feedback: string;
    }) => homeworkService.gradeSubmission(submissionId, grade, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });
};
