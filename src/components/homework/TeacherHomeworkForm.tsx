import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Save, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { GlassCard } from '@/components/ui/glass-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/i18n';
import { 
  homeworkStore, 
  type ExtendedHomework,
  mockTeacherGroups,
  mockSubjects,
} from '@/data/homework-store';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface TeacherHomeworkFormProps {
  homework?: ExtendedHomework | null;
  teacherId: string;
  onBack: () => void;
  onSave: () => void;
}

export const TeacherHomeworkForm: React.FC<TeacherHomeworkFormProps> = ({
  homework,
  teacherId,
  onBack,
  onSave,
}) => {
  const { t } = useTranslation();
  const isEditing = !!homework;
  
  const [title, setTitle] = useState(homework?.title || '');
  const [description, setDescription] = useState(homework?.description || '');
  const [subject, setSubject] = useState(homework?.subject || '');
  const [groupId, setGroupId] = useState(homework?.groupId || '');
  const [dueDate, setDueDate] = useState(
    homework?.dueDate 
      ? format(new Date(homework.dueDate), "yyyy-MM-dd'T'HH:mm")
      : format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm")
  );
  const [rubric, setRubric] = useState(homework?.rubric || '');
  const [maxGrade, setMaxGrade] = useState(homework?.maxGrade?.toString() || '');
  const [isSaving, setIsSaving] = useState(false);
  
  const selectedGroup = mockTeacherGroups.find(g => g.id === groupId);
  
  const handleSubmit = async (asDraft: boolean = false) => {
    if (!title.trim()) {
      toast({ title: 'Ошибка', description: 'Введите название задания', variant: 'destructive' });
      return;
    }
    if (!subject) {
      toast({ title: 'Ошибка', description: 'Выберите предмет', variant: 'destructive' });
      return;
    }
    if (!groupId) {
      toast({ title: 'Ошибка', description: 'Выберите группу', variant: 'destructive' });
      return;
    }
    
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 500));
    
    const homeworkData = {
      title: title.trim(),
      description: description.trim(),
      subject,
      groupId,
      groupName: selectedGroup?.name || '',
      teacherId,
      teacherName: 'Елена Петрова', // Mock
      dueDate: new Date(dueDate),
      attachments: homework?.attachments || [],
      status: asDraft ? 'draft' as const : 'published' as const,
      rubric: rubric.trim() || undefined,
      maxGrade: maxGrade ? parseInt(maxGrade) : undefined,
    };
    
    if (isEditing && homework) {
      homeworkStore.updateHomework(homework.id, homeworkData);
    } else {
      homeworkStore.createHomework(homeworkData);
    }
    
    setIsSaving(false);
    toast({
      title: asDraft ? 'Черновик сохранён' : 'Задание опубликовано',
      description: asDraft ? 'Вы можете опубликовать его позже' : 'Ученики увидят задание',
    });
    onSave();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="min-h-screen bg-background pb-24"
    >
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="rounded-xl"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-display text-lg font-bold flex-1">
            {isEditing ? 'Редактировать задание' : 'Новое задание'}
          </h1>
        </div>
      </header>
      
      <main className="p-4 space-y-4">
        {/* Basic info */}
        <GlassCard className="p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Название задания *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Прочитать главу 3"
              className="rounded-xl"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Предмет *</label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Выберите предмет" />
                </SelectTrigger>
                <SelectContent>
                  {mockSubjects.map((subj) => (
                    <SelectItem key={subj} value={subj}>{subj}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Группа *</label>
              <Select value={groupId} onValueChange={setGroupId}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Выберите группу" />
                </SelectTrigger>
                <SelectContent>
                  {mockTeacherGroups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name} ({group.ageRange})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Описание задания</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Подробное описание задания для учеников..."
              className="min-h-[120px] rounded-xl resize-none"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Срок сдачи *
            </label>
            <Input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded-xl"
            />
          </div>
        </GlassCard>
        
        {/* Grading */}
        <GlassCard className="p-4 space-y-4">
          <h3 className="font-medium">Оценивание (опционально)</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Критерии оценки</label>
            <Textarea
              value={rubric}
              onChange={(e) => setRubric(e.target.value)}
              placeholder="• Критерий 1 (0-3 балла)&#10;• Критерий 2 (0-2 балла)"
              className="min-h-[100px] rounded-xl resize-none"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Максимальный балл</label>
            <Input
              type="number"
              value={maxGrade}
              onChange={(e) => setMaxGrade(e.target.value)}
              placeholder="10"
              className="rounded-xl w-24"
              min="1"
              max="100"
            />
          </div>
        </GlassCard>
        
        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={() => handleSubmit(true)}
            disabled={isSaving}
            className="flex-1 rounded-xl gap-2"
          >
            <Save className="w-4 h-4" />
            Сохранить черновик
          </Button>
          
          <Button
            onClick={() => handleSubmit(false)}
            disabled={isSaving}
            className="flex-1 rounded-xl gap-2"
          >
            <Send className="w-4 h-4" />
            Опубликовать
          </Button>
        </div>
      </main>
    </motion.div>
  );
};
