import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, Circle, Send, BookOpen } from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { HomeworkCard, HomeworkDetails } from '@/components/homework';
import { useHomeworkWithProgress } from '@/hooks/useHomework';
import type { HomeworkWithProgress } from '@/services/homework';
import type { ExtendedHomework, HomeworkProgressStatus } from '@/data/homework-store';

// Adapter function to convert service homework to UI format
const adaptHomeworkForUI = (hw: HomeworkWithProgress): ExtendedHomework => ({
  id: hw.id,
  title: hw.title,
  description: hw.description || '',
  dueDate: hw.dueDate || new Date(),
  groupId: hw.groupId || '',
  attachments: hw.attachments,
  createdAt: hw.createdAt,
  status: 'published',
  teacherId: hw.createdBy || '',
  subject: 'Общее',
  teacherName: '',
  groupName: '',
  submissions: hw.submission ? [{
    id: hw.submission.id,
    homeworkId: hw.submission.homeworkId,
    studentId: hw.submission.childId,
    content: hw.submission.content || '',
    attachments: hw.submission.attachments,
    submittedAt: hw.submission.submittedAt,
    grade: hw.submission.grade ? parseInt(hw.submission.grade) : undefined,
    feedback: hw.submission.feedback || undefined,
    gradedAt: hw.submission.reviewedAt || undefined,
  }] : [],
});

// Map service status to UI status
const mapProgressStatus = (status: string): HomeworkProgressStatus => {
  switch (status) {
    case 'graded': return 'graded';
    case 'submitted': return 'submitted';
    case 'overdue': return 'not_started';
    case 'pending': return 'not_started';
    default: return 'not_started';
  }
};

const statusFilters: { id: HomeworkProgressStatus | 'all'; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'Все', icon: BookOpen },
  { id: 'not_started', label: 'Не начато', icon: Circle },
  { id: 'in_progress', label: 'В работе', icon: Clock },
  { id: 'submitted', label: 'Сдано', icon: Send },
  { id: 'graded', label: 'Проверено', icon: CheckCircle2 },
];

const Homework = () => {
  const { t } = useTranslation();
  const { selectedChild } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState<HomeworkProgressStatus | 'all'>('all');
  const [selectedHomework, setSelectedHomework] = useState<ExtendedHomework | null>(null);
  
  // Get group ID and child ID from auth context
  const groupId = selectedChild?.groupId || null;
  const childId = selectedChild?.id || null;
  const studentName = selectedChild?.firstName ? `${selectedChild.firstName} ${selectedChild.lastName}` : 'Ученик';
  
  // Fetch homework with progress
  const { data: rawHomework = [], isLoading, refetch } = useHomeworkWithProgress(groupId, childId);
  
  // Transform homework data for UI
  const homeworkList = useMemo(() => {
    return rawHomework.map(hw => ({
      ...adaptHomeworkForUI(hw),
      progressStatus: mapProgressStatus(hw.progressStatus),
    }));
  }, [rawHomework]);
  
  // Filter homework
  const filteredHomework = useMemo(() => {
    if (selectedFilter === 'all') return homeworkList;
    return homeworkList.filter(hw => hw.progressStatus === selectedFilter);
  }, [homeworkList, selectedFilter]);
  
  // Group by status for counts
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: homeworkList.length };
    homeworkList.forEach(hw => {
      counts[hw.progressStatus] = (counts[hw.progressStatus] || 0) + 1;
    });
    return counts;
  }, [homeworkList]);
  
  const handleSubmissionChange = () => {
    refetch();
  };
  
  if (selectedHomework) {
    return (
      <HomeworkDetails
        homework={selectedHomework}
        studentId={childId || ''}
        studentName={studentName}
        onBack={() => setSelectedHomework(null)}
        onSubmissionChange={handleSubmissionChange}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4">
          <h1 className="font-display text-xl font-bold">{t('nav.homework')}</h1>
        </div>
        
        {/* Status filters */}
        <div className="px-4 pb-3 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2">
            {statusFilters.map((filter) => {
              const Icon = filter.icon;
              const isActive = selectedFilter === filter.id;
              const count = statusCounts[filter.id] || 0;
              
              return (
                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={cn(
                    'relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all',
                    isActive 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {filter.label}
                  {count > 0 && (
                    <span className={cn(
                      'ml-1 px-1.5 py-0.5 rounded-full text-xs',
                      isActive ? 'bg-primary-foreground/20' : 'bg-muted-foreground/20'
                    )}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <main className="p-4 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredHomework.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <BookOpen className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-1">Нет заданий</h3>
                <p className="text-sm text-muted-foreground max-w-[250px]">
                  {selectedFilter === 'all' 
                    ? 'Домашних заданий пока нет. Отдыхайте!'
                    : 'Нет заданий с таким статусом'}
                </p>
              </motion.div>
            ) : (
              filteredHomework.map((homework, index) => (
                <motion.div
                  key={homework.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <HomeworkCard
                    homework={homework}
                    progressStatus={homework.progressStatus}
                    onClick={() => setSelectedHomework(homework)}
                  />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        )}
      </main>
      
      <GlassBottomNav />
    </div>
  );
};

export default Homework;
