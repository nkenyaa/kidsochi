import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Send, Loader2 } from 'lucide-react';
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
import { useCreateHomework, useUpdateHomework } from '@/hooks/useHomework';
import { HomeworkFileUpload } from './HomeworkFileUpload';
import { toast } from 'sonner';
import { format } from 'date-fns';
import type { HomeworkItem, Attachment } from '@/services/homework';

interface TeacherHomeworkFormProps {
  homework?: HomeworkItem | null;
  teacherId: string;
  groups: { id: string; name: string; ageRange?: string | null }[];
  onBack: () => void;
  onSave: () => void;
}

export const TeacherHomeworkForm: React.FC<TeacherHomeworkFormProps> = ({
  homework,
  teacherId,
  groups,
  onBack,
  onSave,
}) => {
  const isEditing = !!homework;
  
  const [title, setTitle] = useState(homework?.title || '');
  const [description, setDescription] = useState(homework?.description || '');
  const [groupId, setGroupId] = useState(homework?.groupId || '');
  const [attachments, setAttachments] = useState<Attachment[]>(homework?.attachments || []);
  const [dueDate, setDueDate] = useState(
    homework?.dueDate 
      ? format(new Date(homework.dueDate), "yyyy-MM-dd'T'HH:mm")
      : format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm")
  );
  
  const createHomework = useCreateHomework();
  const updateHomework = useUpdateHomework();
  
  const isSaving = createHomework.isPending || updateHomework.isPending;
  
  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error('Введите название задания');
      return;
    }
    if (!groupId) {
      toast.error('Выберите группу');
      return;
    }
    
    const homeworkData = {
      title: title.trim(),
      description: description.trim() || null,
      groupId,
      dueDate: new Date(dueDate),
      attachments,
      createdBy: teacherId,
    };
    
    try {
      if (isEditing && homework) {
        await updateHomework.mutateAsync({ id: homework.id, updates: homeworkData });
        toast.success('Задание обновлено');
      } else {
        await createHomework.mutateAsync(homeworkData);
        toast.success('Задание создано');
      }
      onSave();
    } catch (error) {
      toast.error('Ошибка при сохранении');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="min-h-screen bg-background pb-24"
    >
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
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Группа *</label>
            <Select value={groupId} onValueChange={setGroupId}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Выберите группу" />
              </SelectTrigger>
              <SelectContent>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.name} {group.ageRange && `(${group.ageRange})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
        
        {/* File Attachments */}
        <GlassCard className="p-4 space-y-3">
          <label className="text-sm font-medium">Прикреплённые файлы</label>
          <HomeworkFileUpload
            homeworkId={homework?.id || 'new'}
            uploaderId={teacherId}
            type="homework"
            existingAttachments={attachments}
            onAttachmentsChange={setAttachments}
          />
        </GlassCard>
        
        <div className="pt-4">
          <Button
            onClick={handleSubmit}
            disabled={isSaving}
            className="w-full rounded-xl gap-2"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isEditing ? 'Сохранить' : 'Создать задание'}
          </Button>
        </div>
      </main>
    </motion.div>
  );
};