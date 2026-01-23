import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, User, Clock, CheckCircle2, MessageSquare, 
  Send, Star, Paperclip, FileText, Image, Sparkles, Loader2,
  LayoutGrid, List
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { 
  homeworkStore, 
  type ExtendedHomework,
  type ExtendedSubmission,
  homeworkStatusLabels,
  mockStudentsInGroup,
} from '@/data/homework-store';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { BulkGradingMode } from './BulkGradingMode';

interface TeacherSubmissionReviewProps {
  homework: ExtendedHomework;
  onBack: () => void;
  onGraded: () => void;
}

export const TeacherSubmissionReview: React.FC<TeacherSubmissionReviewProps> = ({
  homework,
  onBack,
  onGraded,
}) => {
  const { t } = useTranslation();
  const [gradingMode, setGradingMode] = useState<'single' | 'bulk'>('single');
  const [selectedSubmission, setSelectedSubmission] = useState<ExtendedSubmission | null>(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{
    strengths: string[];
    improvements: string[];
  } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  
  const submissions = useMemo(() => 
    homeworkStore.getSubmissionsForHomework(homework.id),
    [homework.id, refreshKey]
  );
  
  const pendingSubmissions = submissions.filter(s => s.progressStatus === 'submitted');
  const gradedSubmissions = submissions.filter(s => s.progressStatus === 'graded');
  
  const handleGenerateFeedback = async () => {
    if (!selectedSubmission) return;
    
    setIsGeneratingFeedback(true);
    setAiSuggestions(null);
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-feedback', {
        body: {
          homeworkTitle: homework.title,
          homeworkDescription: homework.description || '',
          rubric: homework.rubric,
          maxGrade: homework.maxGrade,
          studentName: selectedSubmission.studentName,
          studentSubmission: selectedSubmission.content || '',
          attachmentNames: selectedSubmission.attachments.map(a => a.name),
        }
      });

      if (error) throw error;

      if (data.error) {
        toast({
          title: 'Ошибка',
          description: data.error,
          variant: 'destructive',
        });
        return;
      }

      // Apply AI suggestions
      if (data.feedback) {
        setFeedback(data.feedback);
      }
      if (data.suggestedGrade !== null && data.suggestedGrade !== undefined) {
        setGrade(String(data.suggestedGrade));
      }
      if (data.strengths || data.improvements) {
        setAiSuggestions({
          strengths: data.strengths || [],
          improvements: data.improvements || [],
        });
      }

      toast({
        title: 'Комментарий сгенерирован',
        description: 'AI предложил комментарий и оценку. Вы можете отредактировать их.',
      });
    } catch (error) {
      console.error('Error generating feedback:', error);
      toast({
        title: 'Ошибка',
        description: 'Не удалось сгенерировать комментарий',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingFeedback(false);
    }
  };
  
  const handleGrade = async () => {
    if (!selectedSubmission) return;
    
    const gradeNum = parseInt(grade);
    if (isNaN(gradeNum) || gradeNum < 0) {
      toast({ title: 'Ошибка', description: 'Введите корректную оценку', variant: 'destructive' });
      return;
    }
    
    if (homework.maxGrade && gradeNum > homework.maxGrade) {
      toast({ 
        title: 'Ошибка', 
        description: `Оценка не может превышать ${homework.maxGrade}`, 
        variant: 'destructive' 
      });
      return;
    }
    
    setIsGrading(true);
    await new Promise(r => setTimeout(r, 500));
    
    homeworkStore.gradeSubmission(
      selectedSubmission.id,
      gradeNum,
      feedback.trim(),
      'teacher-1'
    );
    
    setIsGrading(false);
    setSelectedSubmission(null);
    setGrade('');
    setFeedback('');
    setAiSuggestions(null);
    onGraded();
    
    toast({
      title: 'Оценка выставлена',
      description: `${selectedSubmission.studentName} получил(а) оценку ${gradeNum}`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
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
              <h1 className="font-display text-lg font-bold truncate">Ответы учеников</h1>
              <p className="text-xs text-muted-foreground truncate">{homework.title}</p>
            </div>
          </div>
        </div>
      </header>
      
      <main className="p-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <GlassCard className="p-3 text-center">
            <p className="text-2xl font-bold text-accent-cyan">{submissions.length}</p>
            <p className="text-xs text-muted-foreground">Сдано</p>
          </GlassCard>
          <GlassCard className="p-3 text-center">
            <p className="text-2xl font-bold text-accent-yellow">{pendingSubmissions.length}</p>
            <p className="text-xs text-muted-foreground">На проверку</p>
          </GlassCard>
          <GlassCard className="p-3 text-center">
            <p className="text-2xl font-bold text-accent-green">{gradedSubmissions.length}</p>
            <p className="text-xs text-muted-foreground">Проверено</p>
          </GlassCard>
        </div>

        {/* Mode Toggle */}
        {pendingSubmissions.length > 0 && (
          <Tabs value={gradingMode} onValueChange={(v) => setGradingMode(v as 'single' | 'bulk')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="single" className="gap-2">
                <List className="w-4 h-4" />
                По одной
              </TabsTrigger>
              <TabsTrigger value="bulk" className="gap-2">
                <LayoutGrid className="w-4 h-4" />
                Массовая проверка
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        {/* Bulk Grading Mode */}
        {gradingMode === 'bulk' && pendingSubmissions.length > 0 && (
          <BulkGradingMode
            homework={homework}
            submissions={submissions}
            onGradingComplete={() => {
              setRefreshKey(k => k + 1);
              onGraded();
            }}
          />
        )}
        
        {/* Single Grading Mode - Pending submissions */}
        {gradingMode === 'single' && pendingSubmissions.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Ожидают проверки
            </h2>
            
            {pendingSubmissions.map((submission) => (
              <GlassCard
                key={submission.id}
                className={cn(
                  'p-4 cursor-pointer transition-all border-l-4 border-l-accent-yellow',
                  selectedSubmission?.id === submission.id && 'ring-2 ring-accent-cyan'
                )}
                onClick={() => {
                  setSelectedSubmission(submission);
                  setGrade('');
                  setFeedback('');
                  setAiSuggestions(null);
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent-yellow/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-accent-yellow" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{submission.studentName}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {submission.content || 'Без текста'}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(submission.submittedAt), "d MMM, HH:mm", { locale: ru })}
                      </span>
                      {submission.attachments.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Paperclip className="w-3 h-3" />
                          {submission.attachments.length} файл(ов)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
        
        {/* Grading form - Single mode only */}
        {gradingMode === 'single' && (
          <AnimatePresence>
          {selectedSubmission && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <GlassCard className="p-4 space-y-4 border border-accent-cyan/30">
                <h3 className="font-semibold flex items-center gap-2">
                  <Star className="w-4 h-4 text-accent-yellow" />
                  Оценить работу: {selectedSubmission.studentName}
                </h3>
                
                {/* Full submission content */}
                <div className="p-3 rounded-xl bg-muted/50">
                  <p className="text-sm whitespace-pre-wrap">
                    {selectedSubmission.content || 'Нет текстового ответа'}
                  </p>
                  
                  {selectedSubmission.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {selectedSubmission.attachments.map((att) => (
                        <Chip
                          key={att.id}
                          variant="cyan"
                          size="sm"
                          icon={att.type === 'image' ? <Image className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                        >
                          {att.name}
                        </Chip>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* AI Generate Feedback Button */}
                <Button
                  variant="outline"
                  onClick={handleGenerateFeedback}
                  disabled={isGeneratingFeedback}
                  className="w-full rounded-xl gap-2 border-accent-purple/30 text-accent-purple hover:bg-accent-purple/10"
                >
                  {isGeneratingFeedback ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Генерация комментария...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Сгенерировать комментарий с AI
                    </>
                  )}
                </Button>
                
                {/* AI Suggestions Display */}
                <AnimatePresence>
                  {aiSuggestions && (aiSuggestions.strengths.length > 0 || aiSuggestions.improvements.length > 0) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 rounded-xl bg-accent-purple/10 border border-accent-purple/20 space-y-2"
                    >
                      <p className="text-xs font-medium text-accent-purple flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        AI-анализ работы
                      </p>
                      {aiSuggestions.strengths.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-accent-green">Сильные стороны:</p>
                          <ul className="text-xs text-muted-foreground space-y-0.5">
                            {aiSuggestions.strengths.map((s, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className="text-accent-green">✓</span>
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {aiSuggestions.improvements.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-accent-yellow">Можно улучшить:</p>
                          <ul className="text-xs text-muted-foreground space-y-0.5">
                            {aiSuggestions.improvements.map((s, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className="text-accent-yellow">→</span>
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Оценка {homework.maxGrade && `(макс. ${homework.maxGrade})`}
                    </label>
                    <Input
                      type="number"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      placeholder="0"
                      className="rounded-xl"
                      min="0"
                      max={homework.maxGrade || 100}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Комментарий
                    {feedback && aiSuggestions && (
                      <Chip variant="purple" size="sm">AI</Chip>
                    )}
                  </label>
                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Напишите комментарий для ученика..."
                    className="min-h-[80px] rounded-xl resize-none"
                  />
                </div>
                
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedSubmission(null)}
                    className="flex-1 rounded-xl"
                  >
                    Отмена
                  </Button>
                  <Button
                    onClick={handleGrade}
                    disabled={isGrading || !grade}
                    className="flex-1 rounded-xl gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isGrading ? 'Сохранение...' : 'Выставить оценку'}
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
        )}
        
        {/* Graded submissions */}
        {gradedSubmissions.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Проверенные работы
            </h2>
            
            {gradedSubmissions.map((submission) => (
              <GlassCard
                key={submission.id}
                className="p-4 border-l-4 border-l-accent-green"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent-green/20 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-accent-green" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{submission.studentName}</p>
                      <span className="text-lg font-bold text-accent-green">
                        {submission.grade}{homework.maxGrade ? `/${homework.maxGrade}` : ''}
                      </span>
                    </div>
                    {submission.feedback && (
                      <p className="text-sm text-muted-foreground mt-1">{submission.feedback}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      Проверено: {format(new Date(submission.gradedAt!), "d MMM, HH:mm", { locale: ru })}
                    </p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
        
        {/* Empty state */}
        {submissions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <Send className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Нет ответов</h3>
            <p className="text-sm text-muted-foreground max-w-[250px]">
              Ученики ещё не сдали это задание
            </p>
          </div>
        )}
      </main>
    </motion.div>
  );
};
