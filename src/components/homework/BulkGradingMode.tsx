import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckSquare, Square, Sparkles, Loader2, Send, 
  User, Clock, Paperclip, ChevronDown, ChevronUp,
  CheckCircle2, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { 
  homeworkStore, 
  type ExtendedHomework,
  type ExtendedSubmission,
} from '@/data/homework-store';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';

interface BulkGradingModeProps {
  homework: ExtendedHomework;
  submissions: ExtendedSubmission[];
  onGradingComplete: () => void;
}

interface BulkGradeItem {
  submissionId: string;
  studentName: string;
  grade: string;
  feedback: string;
  isLoading: boolean;
  isComplete: boolean;
  error?: string;
  aiSuggestions?: {
    strengths: string[];
    improvements: string[];
  };
}

export const BulkGradingMode: React.FC<BulkGradingModeProps> = ({
  homework,
  submissions,
  onGradingComplete,
}) => {
  const pendingSubmissions = useMemo(() => 
    submissions.filter(s => s.progressStatus === 'submitted'),
    [submissions]
  );

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkGrades, setBulkGrades] = useState<Map<string, BulkGradeItem>>(new Map());
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [isSubmittingAll, setIsSubmittingAll] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const selectedCount = selectedIds.size;
  const allSelected = selectedCount === pendingSubmissions.length && pendingSubmissions.length > 0;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pendingSubmissions.map(s => s.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedIds(newExpanded);
  };

  const updateGradeItem = (submissionId: string, updates: Partial<BulkGradeItem>) => {
    setBulkGrades(prev => {
      const newMap = new Map(prev);
      const existing = newMap.get(submissionId);
      if (existing) {
        newMap.set(submissionId, { ...existing, ...updates });
      }
      return newMap;
    });
  };

  const generateFeedbackForSubmission = async (submission: ExtendedSubmission): Promise<BulkGradeItem> => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-feedback', {
        body: {
          homeworkTitle: homework.title,
          homeworkDescription: homework.description || '',
          rubric: homework.rubric,
          maxGrade: homework.maxGrade,
          studentName: submission.studentName,
          studentSubmission: submission.content || '',
          attachmentNames: submission.attachments.map(a => a.name),
        }
      });

      if (error) throw error;

      if (data.error) {
        return {
          submissionId: submission.id,
          studentName: submission.studentName,
          grade: '',
          feedback: '',
          isLoading: false,
          isComplete: false,
          error: data.error,
        };
      }

      return {
        submissionId: submission.id,
        studentName: submission.studentName,
        grade: data.suggestedGrade?.toString() || '',
        feedback: data.feedback || '',
        isLoading: false,
        isComplete: false,
        aiSuggestions: {
          strengths: data.strengths || [],
          improvements: data.improvements || [],
        },
      };
    } catch (error) {
      console.error('Error generating feedback:', error);
      return {
        submissionId: submission.id,
        studentName: submission.studentName,
        grade: '',
        feedback: '',
        isLoading: false,
        isComplete: false,
        error: 'Ошибка генерации',
      };
    }
  };

  const handleGenerateAllFeedback = async () => {
    if (selectedIds.size === 0) {
      toast({
        title: 'Выберите работы',
        description: 'Выберите хотя бы одну работу для генерации комментариев',
        variant: 'destructive',
      });
      return;
    }

    setIsGeneratingAll(true);

    // Initialize loading state for all selected
    const initialGrades = new Map<string, BulkGradeItem>();
    selectedIds.forEach(id => {
      const submission = pendingSubmissions.find(s => s.id === id);
      if (submission) {
        initialGrades.set(id, {
          submissionId: id,
          studentName: submission.studentName,
          grade: '',
          feedback: '',
          isLoading: true,
          isComplete: false,
        });
      }
    });
    setBulkGrades(initialGrades);

    // Generate feedback for each submission
    const selectedSubmissions = pendingSubmissions.filter(s => selectedIds.has(s.id));
    
    // Process in parallel with a concurrency limit
    const results = await Promise.all(
      selectedSubmissions.map(submission => generateFeedbackForSubmission(submission))
    );

    // Update state with results
    const newGrades = new Map<string, BulkGradeItem>();
    results.forEach(result => {
      newGrades.set(result.submissionId, result);
    });
    setBulkGrades(newGrades);
    setExpandedIds(new Set(selectedIds));
    setIsGeneratingAll(false);

    const successCount = results.filter(r => !r.error).length;
    toast({
      title: 'Генерация завершена',
      description: `Сгенерировано ${successCount} из ${results.length} комментариев`,
    });
  };

  const handleSubmitAllGrades = async () => {
    const gradesToSubmit = Array.from(bulkGrades.entries())
      .filter(([_, item]) => item.grade && !item.isComplete && !item.error);

    if (gradesToSubmit.length === 0) {
      toast({
        title: 'Нет оценок для отправки',
        description: 'Убедитесь, что все выбранные работы имеют оценки',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmittingAll(true);

    let successCount = 0;
    for (const [submissionId, item] of gradesToSubmit) {
      const gradeNum = parseInt(item.grade);
      if (isNaN(gradeNum) || gradeNum < 0) continue;
      
      if (homework.maxGrade && gradeNum > homework.maxGrade) continue;

      homeworkStore.gradeSubmission(
        submissionId,
        gradeNum,
        item.feedback.trim(),
        'teacher-1'
      );

      updateGradeItem(submissionId, { isComplete: true });
      successCount++;
    }

    setIsSubmittingAll(false);

    toast({
      title: 'Оценки выставлены',
      description: `Успешно оценено ${successCount} работ`,
    });

    if (successCount > 0) {
      onGradingComplete();
    }
  };

  const completedCount = Array.from(bulkGrades.values()).filter(item => item.isComplete).length;
  const readyToSubmitCount = Array.from(bulkGrades.values()).filter(item => item.grade && !item.isComplete && !item.error).length;
  const progressPercent = selectedCount > 0 ? (completedCount / selectedCount) * 100 : 0;

  if (pendingSubmissions.length === 0) {
    return (
      <GlassCard className="p-6 text-center">
        <CheckCircle2 className="w-12 h-12 mx-auto text-accent-green mb-3" />
        <h3 className="font-semibold text-lg">Все работы проверены</h3>
        <p className="text-sm text-muted-foreground mt-1">Нет работ, ожидающих проверки</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-4">
      {/* Selection Header */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={allSelected}
              onCheckedChange={toggleSelectAll}
              className="h-5 w-5"
            />
            <span className="text-sm font-medium">
              {selectedCount === 0 
                ? 'Выберите работы' 
                : `Выбрано ${selectedCount} из ${pendingSubmissions.length}`}
            </span>
          </div>
          
          <Button
            onClick={handleGenerateAllFeedback}
            disabled={selectedCount === 0 || isGeneratingAll}
            className="gap-2"
            size="sm"
          >
            {isGeneratingAll ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Генерация...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                AI для {selectedCount} работ
              </>
            )}
          </Button>
        </div>

        {/* Progress bar during generation */}
        {isGeneratingAll && (
          <div className="mt-4">
            <Progress value={0} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1 text-center">
              Генерация комментариев...
            </p>
          </div>
        )}

        {/* Submission progress */}
        {bulkGrades.size > 0 && completedCount > 0 && (
          <div className="mt-4">
            <Progress value={progressPercent} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1 text-center">
              Проверено {completedCount} из {selectedCount}
            </p>
          </div>
        )}
      </GlassCard>

      {/* Submission List */}
      <div className="space-y-3">
        {pendingSubmissions.map((submission) => {
          const isSelected = selectedIds.has(submission.id);
          const gradeItem = bulkGrades.get(submission.id);
          const isExpanded = expandedIds.has(submission.id);

          return (
            <GlassCard
              key={submission.id}
              className={cn(
                'p-4 transition-all border-l-4',
                gradeItem?.isComplete 
                  ? 'border-l-accent-green bg-accent-green/5' 
                  : gradeItem?.error 
                    ? 'border-l-destructive bg-destructive/5'
                    : isSelected 
                      ? 'border-l-accent-cyan' 
                      : 'border-l-accent-yellow'
              )}
            >
              {/* Header Row */}
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleSelect(submission.id)}
                  disabled={gradeItem?.isComplete}
                  className="mt-1 h-5 w-5"
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-accent-yellow/20 flex items-center justify-center">
                        <User className="w-4 h-4 text-accent-yellow" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{submission.studentName}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {format(new Date(submission.submittedAt), "d MMM, HH:mm", { locale: ru })}
                          {submission.attachments.length > 0 && (
                            <>
                              <Paperclip className="w-3 h-3 ml-1" />
                              {submission.attachments.length}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {gradeItem?.isComplete && (
                      <Chip variant="green" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                        Проверено
                      </Chip>
                    )}
                    {gradeItem?.error && (
                      <Chip variant="pink" size="sm" icon={<AlertCircle className="w-3 h-3" />}>
                        Ошибка
                      </Chip>
                    )}
                    {gradeItem?.isLoading && (
                      <Chip variant="cyan" size="sm" icon={<Loader2 className="w-3 h-3 animate-spin" />}>
                        Генерация...
                      </Chip>
                    )}
                  </div>

                  {/* Submission content preview */}
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {submission.content || 'Без текста'}
                  </p>
                </div>

                {/* Expand button */}
                {gradeItem && !gradeItem.isLoading && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleExpanded(submission.id)}
                    className="shrink-0"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>
                )}
              </div>

              {/* Expanded Grading Form */}
              <AnimatePresence>
                {isExpanded && gradeItem && !gradeItem.isLoading && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-border/50 space-y-3"
                  >
                    {/* AI Suggestions */}
                    {gradeItem.aiSuggestions && (gradeItem.aiSuggestions.strengths.length > 0 || gradeItem.aiSuggestions.improvements.length > 0) && (
                      <div className="p-3 rounded-xl bg-accent-purple/10 border border-accent-purple/20 space-y-2">
                        <p className="text-xs font-medium text-accent-purple flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          AI-анализ
                        </p>
                        {gradeItem.aiSuggestions.strengths.length > 0 && (
                          <div className="space-y-0.5">
                            <p className="text-xs font-medium text-accent-green">Сильные стороны:</p>
                            <ul className="text-xs text-muted-foreground">
                              {gradeItem.aiSuggestions.strengths.slice(0, 2).map((s, i) => (
                                <li key={i} className="flex items-start gap-1">
                                  <span className="text-accent-green">✓</span>
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {gradeItem.aiSuggestions.improvements.length > 0 && (
                          <div className="space-y-0.5">
                            <p className="text-xs font-medium text-accent-yellow">Улучшить:</p>
                            <ul className="text-xs text-muted-foreground">
                              {gradeItem.aiSuggestions.improvements.slice(0, 2).map((s, i) => (
                                <li key={i} className="flex items-start gap-1">
                                  <span className="text-accent-yellow">→</span>
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Grade and Feedback inputs */}
                    <div className="grid grid-cols-[80px_1fr] gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium">Оценка</label>
                        <Input
                          type="number"
                          value={gradeItem.grade}
                          onChange={(e) => updateGradeItem(submission.id, { grade: e.target.value })}
                          placeholder="0"
                          className="rounded-xl h-9"
                          min="0"
                          max={homework.maxGrade || 100}
                          disabled={gradeItem.isComplete}
                        />
                        {homework.maxGrade && (
                          <p className="text-[10px] text-muted-foreground">макс. {homework.maxGrade}</p>
                        )}
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-xs font-medium flex items-center gap-1">
                          Комментарий
                          {gradeItem.aiSuggestions && <Chip variant="purple" size="sm">AI</Chip>}
                        </label>
                        <Textarea
                          value={gradeItem.feedback}
                          onChange={(e) => updateGradeItem(submission.id, { feedback: e.target.value })}
                          placeholder="Комментарий..."
                          className="min-h-[60px] rounded-xl resize-none text-sm"
                          disabled={gradeItem.isComplete}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          );
        })}
      </div>

      {/* Submit All Button */}
      {readyToSubmitCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky bottom-20 z-30"
        >
          <Button
            onClick={handleSubmitAllGrades}
            disabled={isSubmittingAll}
            className="w-full gap-2 h-12 text-base shadow-lg"
            size="lg"
          >
            {isSubmittingAll ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Сохранение оценок...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Выставить {readyToSubmitCount} оценок
              </>
            )}
          </Button>
        </motion.div>
      )}
    </div>
  );
};
