import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Plus, Upload, Edit2, Trash2, Clock, Users, MapPin, MoreVertical } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { scheduleStore, groupStore, userStore, ScheduleEntry } from '@/data/admin-store';

const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

const AdminSchedule: React.FC = () => {
  const [entries, setEntries] = useState(scheduleStore.getAll());
  const [selectedDay, setSelectedDay] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const groups = groupStore.getAll();
  const teachers = userStore.getTeachers();

  const [form, setForm] = useState({ groupId: '', subject: '', startTime: '09:00', endTime: '09:45', teacherId: '', room: '', dayOfWeek: 1 });

  const dayEntries = entries.filter(e => e.dayOfWeek === selectedDay).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleCreate = () => {
    if (!form.groupId || !form.subject || !form.teacherId) { toast.error('Заполните обязательные поля'); return; }
    const group = groups.find(g => g.id === form.groupId);
    const teacher = teachers.find(t => t.id === form.teacherId);
    scheduleStore.create({ ...form, groupName: group?.name || '', teacherName: `${teacher?.firstName} ${teacher?.lastName}`, isRecurring: true });
    setEntries(scheduleStore.getAll());
    setIsCreateOpen(false);
    toast.success('Занятие добавлено');
  };

  const handleDelete = (id: string) => { scheduleStore.delete(id); setEntries(scheduleStore.getAll()); toast.success('Удалено'); };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="font-display text-2xl font-bold">Расписание</h1><p className="text-muted-foreground">{entries.length} занятий</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsImportOpen(true)} className="gap-2"><Upload className="w-4 h-4" />Импорт</Button>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2"><Plus className="w-4 h-4" />Добавить</Button>
        </div>
      </div>

      <Tabs value={String(selectedDay)} onValueChange={v => setSelectedDay(Number(v))}>
        <TabsList className="w-full justify-start overflow-x-auto">{[1,2,3,4,5,6].map(d => <TabsTrigger key={d} value={String(d)}>{dayNames[d]}</TabsTrigger>)}</TabsList>
        <TabsContent value={String(selectedDay)} className="mt-4">
          <div className="space-y-3">
            {dayEntries.map((entry, i) => (
              <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
                <GlassCard className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="text-center min-w-[60px]"><p className="font-semibold">{entry.startTime}</p><p className="text-xs text-muted-foreground">{entry.endTime}</p></div>
                    <div className="flex-1">
                      <p className="font-medium">{entry.subject}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{entry.groupName}</span>
                        <span>{entry.teacherName}</span>
                        {entry.room && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{entry.room}</span>}
                      </div>
                    </div>
                    <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end"><DropdownMenuItem className="text-destructive" onClick={() => handleDelete(entry.id)}><Trash2 className="w-4 h-4 mr-2" />Удалить</DropdownMenuItem></DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
            {dayEntries.length === 0 && <GlassCard className="p-8 text-center"><Calendar className="w-10 h-10 mx-auto text-muted-foreground mb-2" /><p className="text-muted-foreground">Нет занятий</p></GlassCard>}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent><DialogHeader><DialogTitle>Новое занятие</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Группа *</Label><Select value={form.groupId} onValueChange={v => setForm({...form, groupId: v})}><SelectTrigger><SelectValue placeholder="Выберите" /></SelectTrigger><SelectContent>{groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Предмет *</Label><Input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label>Начало</Label><Input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} /></div><div className="space-y-2"><Label>Конец</Label><Input type="time" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} /></div></div>
            <div className="space-y-2"><Label>Преподаватель *</Label><Select value={form.teacherId} onValueChange={v => setForm({...form, teacherId: v})}><SelectTrigger><SelectValue placeholder="Выберите" /></SelectTrigger><SelectContent>{teachers.map(t => <SelectItem key={t.id} value={t.id}>{t.firstName} {t.lastName}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>День</Label><Select value={String(form.dayOfWeek)} onValueChange={v => setForm({...form, dayOfWeek: Number(v)})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{[1,2,3,4,5,6].map(d => <SelectItem key={d} value={String(d)}>{dayNames[d]}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Кабинет</Label><Input value={form.room} onChange={e => setForm({...form, room: e.target.value})} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setIsCreateOpen(false)}>Отмена</Button><Button onClick={handleCreate}>Создать</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogContent><DialogHeader><DialogTitle>Импорт расписания</DialogTitle></DialogHeader>
          <div className="py-8 text-center border-2 border-dashed rounded-lg"><Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" /><p className="text-muted-foreground">Перетащите файл .xlsx или .csv</p><Button variant="outline" className="mt-4">Выбрать файл</Button></div>
          <DialogFooter><Button variant="outline" onClick={() => setIsImportOpen(false)}>Закрыть</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSchedule;
