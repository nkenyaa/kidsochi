import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Clock, Paperclip, User, FileText, Upload, Send, 
  CheckCircle2, AlertCircle, Image, X, Download 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import type { ExtendedHomework, ExtendedSubmission, HomeworkProgressStatus } from '@/data/homework-store';
import { homeworkStatusLabels, getDaysUntilDeadline, homeworkStore } from '@/data/homework-store';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from '@/hooks/use-toast';

interface HomeworkDetailsProps {
  homework: ExtendedHomework;
  studentId: string;
  studentName: string;
  onBack: () => void;
  onSubmissionChange?: () => void;
}

export const HomeworkDetails: React.FC<HomeworkDetailsProps> = ({
  homework,
  studentId,
  studentName,
  onBack,
  onSubmissionChange,
}) => {
  const { t } = useTranslation();
  const [submission, setSubmission] = useState<ExtendedSubmission | undefined>(
    homeworkStore.getSubmission(homework.id, studentId)
  );
  const [submissionText, setSubmissionText] = useState(submission?.content || '');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const deadline = getDaysUntilDeadline(new Date(homework.dueDate));
  const progressStatus: HomeworkProgressStatus = submission?.progressStatus || 'not_started';
  const status = homeworkStatusLabels[progressStatus];
  const canSubmit = progressStatus === 'not_started' || progressStatus === 'in_progress';
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };
  
  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };
  
  const handleSubmit = async () => {
    if (!submissionText.trim() && uploadedFiles.length === 0) {
      toast({
        title: 'Ошибка',
        description: 'Добавьте текст или файлы для отправки',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSubmitting(true);
    
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockAttachments = uploadedFiles.map((file, idx) => ({
      id: `att-upload-${Date.now()}-${idx}`,
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type.startsWith('image/') ? 'image' as const : 'document' as const,
      size: file.size,
    }));
    
    if (submission) {
      homeworkStore.updateSubmission(submission.id, {
        content: submissionText,
        attachments: [...submission.attachments, ...mockAttachments],
        progressStatus: 'submitted',
        submittedAt: new Date(),
      });
    } else {
      homeworkStore.createSubmission({
        homeworkId: homework.id,
        studentId,
        studentName,
        content: submissionText,
        attachments: mockAttachments,
        progressStatus: 'submitted',
      });
    }
    
    setSubmission(homeworkStore.getSubmission(homework.id, studentId));
    setIsSubmitting(false);
    setUploadedFiles([]);
    onSubmissionChange?.();
    
    toast({
      title: 'Отправлено!',
      description: 'Домашнее задание успешно сдано',
    });
  };
  
  const handleSaveDraft = () => {
    if (submission) {
      homeworkStore.updateSubmission(submission.id, {
        content: submissionText,
        progressStatus: 'in_progress',
      });
    } else {
      homeworkStore.createSubmission({
        homeworkId: homework.id,
        studentId,
        studentName,
        content: submissionText,
        attachments: [],
        progressStatus: 'in_progress',
      });
    }
    
    setSubmission(homeworkStore.getSubmission(homework.id, studentId));
    onSubmissionChange?.();
    
    toast({
      title: 'Черновик сохранён',
      description: 'Вы можете продолжить позже',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-background pb-24"
    >
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="rounded-xl"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="font-display text-lg font-bold truncate">{homework.subject}</h1>
              <p className="text-xs text-muted-foreground">{homework.teacherName}</p>
            </div>
            <Chip variant={status.color as any} size="sm">{status.label}</Chip>
          </div>
        </div>
      </header>
      
      <main className="p-4 space-y-4">
        {/* Deadline banner */}
        {canSubmit && (
          <div className={cn(
            'p-3 rounded-xl flex items-center gap-3',
            deadline.isOverdue ? 'bg-destructive/10 border border-destructive/20' : 
            deadline.isUrgent ? 'bg-accent-yellow/10 border border-accent-yellow/20' :
            'bg-muted'
          )}>
            <Clock className={cn(
              'w-5 h-5',
              deadline.isOverdue ? 'text-destructive' : 
              deadline.isUrgent ? 'text-accent-yellow' :
              'text-muted-foreground'
            )} />
            <div className="flex-1">
              <p className={cn(
                'text-sm font-medium',
                deadline.isOverdue && 'text-destructive'
              )}>
                {deadline.isOverdue ? 'Срок сдачи истёк' : 'Срок сдачи'}
              </p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(homework.dueDate), "d MMMM, EEEE", { locale: ru })}
              </p>
            </div>
            {!deadline.isOverdue && (
              <span className={cn(
                'text-sm font-semibold',
                deadline.isUrgent ? 'text-accent-yellow' : 'text-muted-foreground'
              )}>
                {deadline.label}
              </span>
            )}
          </div>
        )}
        
        {/* Task description */}
        <GlassCard className="p-4 space-y-4">
          <h2 className="font-semibold text-lg">{homework.title}</h2>
          <p className="text-muted-foreground whitespace-pre-wrap">{homework.description}</p>
          
          {/* Attachments */}
          {homework.attachments.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Paperclip className="w-4 h-4" />
                Материалы
              </h3>
              <div className="space-y-2">
                {homework.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                  >
                    {att.type === 'image' ? (
                      <Image className="w-5 h-5 text-accent-green" />
                    ) : (
                      <FileText className="w-5 h-5 text-accent-cyan" />
                    )}
                    <span className="flex-1 text-sm truncate">{att.name}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Rubric */}
          {homework.rubric && (
            <div className="p-3 rounded-xl bg-accent-purple/10 border border-accent-purple/20">
              <h3 className="text-sm font-medium text-accent-purple mb-2">Критерии оценки</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{homework.rubric}</p>
              {homework.maxGrade && (
                <p className="text-xs text-muted-foreground mt-2">
                  Максимальный балл: {homework.maxGrade}
                </p>
              )}
            </div>
          )}
        </GlassCard>
        
        {/* Graded feedback */}
        {progressStatus === 'graded' && submission && (
          <GlassCard className="p-4 border-l-4 border-l-accent-green space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent-green/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-accent-green" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Оценка</p>
                <p className="text-2xl font-bold text-accent-green">
                  {submission.grade}{homework.maxGrade ? `/${homework.maxGrade}` : ''}
                </p>
              </div>
            </div>
            
            {submission.feedback && (
              <div className="p-3 rounded-xl bg-muted/50">
                <p className="text-sm font-medium mb-1">Комментарий педагога:</p>
                <p className="text-sm text-muted-foreground">{submission.feedback}</p>
              </div>
            )}
            
            <p className="text-xs text-muted-foreground">
              Проверено: {format(new Date(submission.gradedAt!), "d MMM в HH:mm", { locale: ru })}
            </p>
          </GlassCard>
        )}
        
        {/* Previous submission */}
        {submission && submission.content && progressStatus !== 'not_started' && (
          <GlassCard className="p-4 space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <Send className="w-4 h-4" />
              Ваш ответ
            </h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{submission.content}</p>
            
            {submission.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {submission.attachments.map((att) => (
                  <Chip key={att.id} variant="cyan" size="sm" icon={<Paperclip className="w-3 h-3" />}>
                    {att.name}
                  </Chip>
                ))}
              </div>
            )}
            
            <p className="text-xs text-muted-foreground">
              Отправлено: {format(new Date(submission.submittedAt), "d MMM в HH:mm", { locale: ru })}
            </p>
          </GlassCard>
        )}
        
        {/* Submission form */}
        {canSubmit && (
          <GlassCard className="p-4 space-y-4">
            <h3 className="font-medium">Ваш ответ</h3>
            
            <Textarea
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Напишите ваш ответ или комментарий..."
              className="min-h-[120px] rounded-xl resize-none"
            />
            
            {/* Uploaded files preview */}
            {uploadedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/50"
                  >
                    {file.type.startsWith('image/') ? (
                      <Image className="w-4 h-4 text-accent-green" />
                    ) : (
                      <FileText className="w-4 h-4 text-accent-cyan" />
                    )}
                    <span className="text-xs truncate max-w-[100px]">{file.name}</span>
                    <button
                      onClick={() => removeFile(idx)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Actions */}
            <div className="flex items-center gap-3">
              <label className="cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-border hover:bg-muted/50 transition-colors">
                  <Upload className="w-4 h-4" />
                  <span className="text-sm">Прикрепить</span>
                </div>
              </label>
              
              <div className="flex-1" />
              
              <Button
                variant="outline"
                onClick={handleSaveDraft}
                className="rounded-xl"
                disabled={isSubmitting}
              >
                Черновик
              </Button>
              
              <Button
                onClick={handleSubmit}
                className="rounded-xl gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Upload className="w-4 h-4" />
                    </motion.div>
                    Отправка...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Сдать
                  </>
                )}
              </Button>
            </div>
          </GlassCard>
        )}
      </main>
    </motion.div>
  );
};
