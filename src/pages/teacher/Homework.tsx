import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, BookOpen, Users, Calendar, MoreVertical, Edit, Trash2, Loader2, Eye } from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { useHomeworkForTeacher, useSubmissionsForHomework, useDeleteHomework } from '@/hooks/useHomework';
import { useTeacherGroups } from '@/hooks/useTeacherGroups';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';
import { TeacherHomeworkForm } from '@/components/homework/TeacherHomeworkForm';
import type { HomeworkItem } from '@/services/homework';

const TeacherHomework = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [homeworkToDelete, setHomeworkToDelete] = useState<HomeworkItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingHomework, setEditingHomework] = useState<HomeworkItem | null>(null);
  
  const teacherId = user?.id || null;
  
  const { data: homework = [], isLoading } = useHomeworkForTeacher(teacherId);
  const { data: groups = [] } = useTeacherGroups(teacherId);
  const deleteHomework = useDeleteHomework();
  
  const homeworkList = useMemo(() => {
    let list = [...homework];
    if (selectedGroup !== 'all') {
      list = list.filter(hw => hw.groupId === selectedGroup);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [homework, selectedGroup]);
  
  const handleDeleteHomework = async () => {
    if (homeworkToDelete) {
      const result = await deleteHomework.mutateAsync(homeworkToDelete.id);
      if (result) {
        toast.success('Задание удалено');
      } else {
        toast.error('Ошибка при удалении');
      }
      setDeleteDialogOpen(false);
      setHomeworkToDelete(null);
    }
  };
  
  const handleEdit = (hw: HomeworkItem) => {
    setEditingHomework(hw);
    setShowForm(true);
  };
  
  const handleFormClose = () => {
    setShowForm(false);
    setEditingHomework(null);
  };

  if (showForm) {
    return (
      <TeacherHomeworkForm
        homework={editingHomework}
        teacherId={teacherId || ''}
        groups={groups}
        onBack={handleFormClose}
        onSave={handleFormClose}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4 flex items-center justify-between">
          <h1 className="font-display text-xl font-bold">{t('nav.homework')}</h1>
          <Button size="sm" className="gap-2" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4" />
            Создать
          </Button>
        </div>
        
        <div className="px-4 pb-3 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2">
            <button onClick={() => setSelectedGroup('all')} className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all', selectedGroup === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted')}>
              Все группы
            </button>
            {groups.map((group) => (
              <button key={group.id} onClick={() => setSelectedGroup(group.id)} className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all', selectedGroup === group.id ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted')}>
                {group.name}
              </button>
            ))}
          </div>
        </div>
      </header>
      
      <main className="p-4 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {homeworkList.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <BookOpen className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-1">Нет заданий</h3>
                <p className="text-sm text-muted-foreground max-w-[250px] mb-4">Создайте первое задание для ваших учеников</p>
                <Button className="gap-2" onClick={() => setShowForm(true)}><Plus className="w-4 h-4" />Создать задание</Button>
              </motion.div>
            ) : (
              homeworkList.map((hw, index) => (
                <HomeworkCard
                  key={hw.id}
                  homework={hw}
                  groups={groups}
                  index={index}
                  onEdit={() => handleEdit(hw)}
                  onDelete={() => { setHomeworkToDelete(hw); setDeleteDialogOpen(true); }}
                  onReview={() => navigate(`/teacher/homework/${hw.id}/review`)}
                />
              ))
            )}
          </AnimatePresence>
        )}
      </main>
      
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Удалить задание?</DialogTitle><DialogDescription>Задание будет удалено безвозвратно.</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Отмена</Button>
            <Button variant="destructive" onClick={handleDeleteHomework} disabled={deleteHomework.isPending}>
              {deleteHomework.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Удалить'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <GlassBottomNav variant="teacher" />
    </div>
  );
};

interface HomeworkCardProps {
  homework: HomeworkItem;
  groups: { id: string; name: string }[];
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  onReview: () => void;
}

const HomeworkCard: React.FC<HomeworkCardProps> = ({ homework, groups, index, onEdit, onDelete, onReview }) => {
  const { data: submissions = [] } = useSubmissionsForHomework(homework.id);
  const groupName = groups.find(g => g.id === homework.groupId)?.name || 'Группа';
  const dueDate = homework.dueDate ? new Date(homework.dueDate) : null;
  const isPastDue = dueDate && dueDate < new Date();
  
  const submitted = submissions.length;
  const graded = submissions.filter(s => s.grade).length;
  const pending = submitted - graded;
  
  return (
    <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <GlassCard className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Chip variant="muted" size="sm">{groupName}</Chip>
            </div>
            <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{homework.title}</h3>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              {dueDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span className={isPastDue ? 'text-destructive' : ''}>до {format(dueDate, 'd MMM', { locale: ru })}</span>
                </span>
              )}
              <span className="flex items-center gap-1"><Users className="w-4 h-4" />{submitted} сдали</span>
            </div>
            {pending > 0 && <div className="mt-2"><Chip variant="yellow" size="sm">{pending} на проверке</Chip></div>}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><button className="p-2 rounded-lg hover:bg-secondary"><MoreVertical className="w-5 h-5 text-muted-foreground" /></button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onReview}><Eye className="w-4 h-4 mr-2" />Проверить работы</DropdownMenuItem>
              <DropdownMenuItem onClick={onEdit}><Edit className="w-4 h-4 mr-2" />Редактировать</DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive"><Trash2 className="w-4 h-4 mr-2" />Удалить</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </GlassCard>
    </motion.div>
  );
};

export default TeacherHomework;