import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Paperclip, ChevronRight, AlertCircle, CheckCircle2, Circle, Send } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import type { ExtendedHomework, HomeworkProgressStatus } from '@/data/homework-store';
import { homeworkStatusLabels, getDaysUntilDeadline } from '@/data/homework-store';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface HomeworkCardProps {
  homework: ExtendedHomework;
  progressStatus: HomeworkProgressStatus;
  onClick?: () => void;
}

const statusIcons: Record<HomeworkProgressStatus, React.ElementType> = {
  not_started: Circle,
  in_progress: Clock,
  submitted: Send,
  graded: CheckCircle2,
};

export const HomeworkCard: React.FC<HomeworkCardProps> = ({
  homework,
  progressStatus,
  onClick,
}) => {
  const { t } = useTranslation();
  const deadline = getDaysUntilDeadline(new Date(homework.dueDate));
  const status = homeworkStatusLabels[progressStatus];
  const StatusIcon = statusIcons[progressStatus];
  
  const getSubjectColor = (subject: string) => {
    const colors: Record<string, string> = {
      'Английский язык': 'yellow',
      'Подготовка к школе': 'cyan',
      'Математика': 'purple',
      'Творческая студия': 'green',
      'Робототехника': 'cyan',
      'Шахматы': 'purple',
    };
    return colors[subject] || 'cyan';
  };
  
  const subjectColor = getSubjectColor(homework.subject);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
    >
      <GlassCard
        className={cn(
          'p-4 cursor-pointer transition-all hover:shadow-lg border-l-4',
          progressStatus === 'graded' && 'border-l-accent-green',
          progressStatus === 'submitted' && 'border-l-accent-cyan',
          progressStatus === 'in_progress' && 'border-l-accent-yellow',
          progressStatus === 'not_started' && deadline.isOverdue && 'border-l-destructive',
          progressStatus === 'not_started' && !deadline.isOverdue && 'border-l-muted-foreground/30'
        )}
        onClick={onClick}
      >
        <div className="flex items-start gap-3">
          {/* Status icon */}
          <div className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
            progressStatus === 'graded' && 'bg-accent-green/20',
            progressStatus === 'submitted' && 'bg-accent-cyan/20',
            progressStatus === 'in_progress' && 'bg-accent-yellow/20',
            progressStatus === 'not_started' && 'bg-muted',
          )}>
            <StatusIcon className={cn(
              'w-5 h-5',
              progressStatus === 'graded' && 'text-accent-green',
              progressStatus === 'submitted' && 'text-accent-cyan',
              progressStatus === 'in_progress' && 'text-accent-yellow',
              progressStatus === 'not_started' && 'text-muted-foreground',
            )} />
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Chip variant={subjectColor as any} size="sm">{homework.subject}</Chip>
              <Chip variant={status.color as any} size="sm">{status.label}</Chip>
            </div>
            
            <h3 className="font-semibold text-sm line-clamp-2">{homework.title}</h3>
            
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {format(new Date(homework.dueDate), 'd MMM', { locale: ru })}
              </span>
              
              {homework.attachments.length > 0 && (
                <span className="flex items-center gap-1">
                  <Paperclip className="w-3 h-3" />
                  {homework.attachments.length}
                </span>
              )}
              
              <span className="text-xs">{homework.teacherName}</span>
            </div>
          </div>
          
          {/* Deadline warning & chevron */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {deadline.isUrgent && progressStatus !== 'graded' && progressStatus !== 'submitted' && (
              <div className={cn(
                'px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1',
                deadline.isOverdue ? 'bg-destructive/10 text-destructive' : 'bg-accent-yellow/10 text-accent-yellow'
              )}>
                {deadline.isOverdue && <AlertCircle className="w-3 h-3" />}
                {deadline.label}
              </div>
            )}
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};
