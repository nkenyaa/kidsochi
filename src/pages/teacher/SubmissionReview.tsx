import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, User, Clock, CheckCircle2, MessageSquare, 
  Star, Paperclip, FileText, Image, Sparkles, Loader2,
  LayoutGrid, List, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { Chip } from '@/components/ui/chip';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useSubmissionsForHomework, useGradeSubmission } from '@/hooks/useHomework';
import { homeworkService } from '@/services/homework';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { HomeworkSubmission, HomeworkItem } from '@/services/homework';
import type { Attachment } from '@/types';

const SubmissionReview = () => {
  const { homeworkId } = useParams<{ homeworkId: string }>();
  const navigate = useNavigate();
  
  const [homework, setHomework] = useState<HomeworkItem | null>(null);
  const [loadingHomework, setLoadingHomework] = useState(true);
  const [gradingMode, setGradingMode] = useState<'single' | 'bulk'>('single');
  const [selectedSubmission, setSelectedSubmission] = useState<HomeworkSubmission | null>(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{
    strengths: string[];
    improvements: string[];
  } | null>(null);
  
  // Fetch homework on mount
  React.useEffect(() => {
    const fetchHomework = async () => {
      if (!homeworkId) return;
      setLoadingHomework(true);
      const hw = await homeworkService.getHomeworkById(homeworkId);
      setHomework(hw);
      setLoadingHomework(false);
    };
    fetchHomework();
  }, [homeworkId]);
  
  const { data: submissions = [], isLoading: loadingSubmissions } = useSubmissionsForHomework(homeworkId || null);
  const gradeSubmission = useGradeSubmission();
  
  const pendingSubmissions = submissions.filter(s => !s.grade);
  const gradedSubmissions = submissions.filter(s => s.grade);
  
  const handleGenerateFeedback = async () => {
    if (!selectedSubmission || !homework) return;
    
    setIsGeneratingFeedback(true);
    setAiSuggestions(null);
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-feedback', {
        body: {
          homeworkTitle: homework.title,
          homeworkDescription: homework.description || '',
          studentSubmission: selectedSubmission.content || '',
          attachmentNames: selectedSubmission.attachments.map((a: Attachment) => a.name),
        }
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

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

      toast.success('AI сгенерировал комментарий');
    } catch (error) {
      console.error('Error generating feedback:', error);
      toast.error('Не удалось сгенерировать комментарий');
    } finally {
      setIsGeneratingFeedback(false);
    }
  };
  
  const handleGrade = async () => {
    if (!selectedSubmission || !grade) return;
    
    try {
      await gradeSubmission.mutateAsync({
        submissionId: selectedSubmission.id,
        grade,
        feedback: feedback.trim(),
      });
      
      toast.success('Оценка выставлена');
      setSelectedSubmission(null);
      setGrade('');
      setFeedback('');
      setAiSuggestions(null);
    } catch (error) {
      toast.error('Ошибка при сохранении оценки');
    }
  };

  if (loadingHomework || loadingSubmissions) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!homework) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <p className="text-muted-foreground mb-4">Задание не найдено</p>
        <Button onClick={() => navigate('/teacher/homework')}>Назад</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/teacher/homework')}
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
            <p className="text-2xl font-bold text-primary">{submissions.length}</p>
            <p className="text-xs text-muted-foreground">Сдано</p>
          </GlassCard>
          <GlassCard className="p-3 text-center">
            <p className="text-2xl font-bold text-yellow-500">{pendingSubmissions.length}</p>
            <p className="text-xs text-muted-foreground">На проверку</p>
          </GlassCard>
          <GlassCard className="p-3 text-center">
            <p className="text-2xl font-bold text-green-500">{gradedSubmissions.length}</p>
            <p className="text-xs text-muted-foreground">Проверено</p>
          </GlassCard>
        </div>

        {/* Mode Toggle */}
        {pendingSubmissions.length > 1 && (
          <Tabs value={gradingMode} onValueChange={(v) => setGradingMode(v as 'single' | 'bulk')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="single" className="gap-2">
                <List className="w-4 h-4" />
                По одной
              </TabsTrigger>
              <TabsTrigger value="bulk" className="gap-2">
                <LayoutGrid className="w-4 h-4" />
                Массовая
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
        
        {/* Pending submissions */}
        {pendingSubmissions.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Ожидают проверки
            </h2>
            
            {pendingSubmissions.map((submission) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                isSelected={selectedSubmission?.id === submission.id}
                onClick={() => {
                  setSelectedSubmission(submission);
                  setGrade('');
                  setFeedback('');
                  setAiSuggestions(null);
                }}
              />
            ))}
          </div>
        )}
        
        {/* Grading form */}
        <AnimatePresence>
          {selectedSubmission && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <GlassCard className="p-4 space-y-4 border border-primary/30">
                <h3 className="font-semibold flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  Оценить работу
                </h3>
                
                {/* Submission content */}
                <div className="p-3 rounded-xl bg-muted/50">
                  <p className="text-sm whitespace-pre-wrap">
                    {selectedSubmission.content || 'Нет текстового ответа'}
                  </p>
                  
                  {selectedSubmission.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {selectedSubmission.attachments.map((att: Attachment) => (
                        <a
                          key={att.id}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-background text-xs hover:bg-secondary transition-colors"
                        >
                          {att.type === 'image' ? <Image className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                          {att.name}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* AI Generate Button */}
                <Button
                  variant="outline"
                  onClick={handleGenerateFeedback}
                  disabled={isGeneratingFeedback}
                  className="w-full rounded-xl gap-2"
                >
                  {isGeneratingFeedback ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Генерация...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Сгенерировать с AI
                    </>
                  )}
                </Button>
                
                {/* AI Suggestions */}
                <AnimatePresence>
                  {aiSuggestions && (aiSuggestions.strengths.length > 0 || aiSuggestions.improvements.length > 0) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2"
                    >
                      <p className="text-xs font-medium text-purple-500 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        AI-анализ
                      </p>
                      {aiSuggestions.strengths.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-green-500">Сильные стороны:</p>
                          <ul className="text-xs text-muted-foreground space-y-0.5">
                            {aiSuggestions.strengths.map((s, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className="text-green-500">✓</span>{s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {aiSuggestions.improvements.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-yellow-500">Можно улучшить:</p>
                          <ul className="text-xs text-muted-foreground space-y-0.5">
                            {aiSuggestions.improvements.map((s, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className="text-yellow-500">→</span>{s}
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
                    <label className="text-sm font-medium">Оценка</label>
                    <Input
                      type="text"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      placeholder="5"
                      className="rounded-xl"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Комментарий
                  </label>
                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Комментарий для ученика..."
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
                    disabled={gradeSubmission.isPending || !grade}
                    className="flex-1 rounded-xl gap-2"
                  >
                    {gradeSubmission.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Выставить
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Graded submissions */}
        {gradedSubmissions.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Проверенные
            </h2>
            
            {gradedSubmissions.map((submission) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                isGraded
              />
            ))}
          </div>
        )}
        
        {submissions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Нет ответов</h3>
            <p className="text-sm text-muted-foreground">Ученики ещё не сдали работы</p>
          </div>
        )}
      </main>
      
      <GlassBottomNav variant="teacher" />
    </div>
  );
};

interface SubmissionCardProps {
  submission: HomeworkSubmission;
  isSelected?: boolean;
  isGraded?: boolean;
  onClick?: () => void;
}

const SubmissionCard: React.FC<SubmissionCardProps> = ({
  submission,
  isSelected,
  isGraded,
  onClick,
}) => {
  return (
    <GlassCard
      className={cn(
        'p-4 transition-all',
        isGraded ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-yellow-500 cursor-pointer',
        isSelected && 'ring-2 ring-primary'
      )}
      onClick={isGraded ? undefined : onClick}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          'w-10 h-10 rounded-full flex items-center justify-center',
          isGraded ? 'bg-green-500/20' : 'bg-yellow-500/20'
        )}>
          <User className={cn('w-5 h-5', isGraded ? 'text-green-500' : 'text-yellow-500')} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold">Ученик</p>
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
                {submission.attachments.length}
              </span>
            )}
            {isGraded && submission.grade && (
              <Chip variant="green" size="sm">
                <Star className="w-3 h-3 mr-1" />
                {submission.grade}
              </Chip>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
};

export default SubmissionReview;