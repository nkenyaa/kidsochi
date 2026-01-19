import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, BookOpen, Users, Calendar, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { homeworkStore, mockTeacherGroups, type ExtendedHomework } from '@/data/homework-store';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';

const TeacherHomework = () => {
  const { t } = useTranslation();
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [homeworkToDelete, setHomeworkToDelete] = useState<ExtendedHomework | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  
  const teacherId = 'teacher-1';
  
  const homeworkList = useMemo(() => {
    let list = homeworkStore.getHomeworkForTeacher(teacherId);
    if (selectedGroup !== 'all') {
      list = list.filter(hw => hw.groupId === selectedGroup);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [teacherId, selectedGroup, refreshKey]);
  
  const handleDeleteHomework = () => {
    if (homeworkToDelete) {
      homeworkStore.deleteHomework(homeworkToDelete.id);
      toast.success('Задание удалено');
      setRefreshKey(k => k + 1);
      setDeleteDialogOpen(false);
      setHomeworkToDelete(null);
    }
  };
  
  const getStatusInfo = (homework: ExtendedHomework) => {
    const submissions = homeworkStore.getSubmissionsForHomework(homework.id);
    const total = 8;
    const submitted = submissions.length;
    const graded = submissions.filter(s => s.grade).length;
    return { total, submitted, graded, pending: submitted - graded };
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4 flex items-center justify-between">
          <h1 className="font-display text-xl font-bold">{t('nav.homework')}</h1>
          <Button size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            Создать
          </Button>
        </div>
        
        <div className="px-4 pb-3 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2">
            <button onClick={() => setSelectedGroup('all')} className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all', selectedGroup === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted')}>
              Все группы
            </button>
            {mockTeacherGroups.map((group) => (
              <button key={group.id} onClick={() => setSelectedGroup(group.id)} className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all', selectedGroup === group.id ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted')}>
                {group.name}
              </button>
            ))}
          </div>
        </div>
      </header>
      
      <main className="p-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {homeworkList.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <BookOpen className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-1">Нет заданий</h3>
              <p className="text-sm text-muted-foreground max-w-[250px] mb-4">Создайте первое задание для ваших учеников</p>
              <Button className="gap-2"><Plus className="w-4 h-4" />Создать задание</Button>
            </motion.div>
          ) : (
            homeworkList.map((homework, index) => {
              const status = getStatusInfo(homework);
              const dueDate = new Date(homework.dueDate);
              const isPastDue = dueDate < new Date();
              
              return (
                <motion.div key={homework.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                  <GlassCard className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Chip variant="cyan" size="sm">{homework.subject}</Chip>
                          <Chip variant="muted" size="sm">{homework.groupName}</Chip>
                        </div>
                        <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{homework.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /><span className={isPastDue ? 'text-destructive' : ''}>до {format(dueDate, 'd MMM', { locale: ru })}</span></span>
                          <span className="flex items-center gap-1"><Users className="w-4 h-4" />{status.submitted}/{status.total} сдали</span>
                        </div>
                        {status.pending > 0 && <div className="mt-2"><Chip variant="yellow" size="sm">{status.pending} на проверке</Chip></div>}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><button className="p-2 rounded-lg hover:bg-secondary"><MoreVertical className="w-5 h-5 text-muted-foreground" /></button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem><Edit className="w-4 h-4 mr-2" />Редактировать</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setHomeworkToDelete(homework); setDeleteDialogOpen(true); }} className="text-destructive focus:text-destructive"><Trash2 className="w-4 h-4 mr-2" />Удалить</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </main>
      
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Удалить задание?</DialogTitle><DialogDescription>Задание будет удалено безвозвратно.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Отмена</Button><Button variant="destructive" onClick={handleDeleteHomework}>Удалить</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <GlassBottomNav variant="teacher" />
    </div>
  );
};

export default TeacherHomework;