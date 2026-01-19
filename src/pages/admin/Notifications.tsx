import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Plus, Send, Clock, Users, Building2, Trash2, MoreVertical, Calendar } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { notificationStore, branchStore, groupStore, NotificationDraft, NotificationTargeting, notificationTargetingLabels } from '@/data/admin-store';

const statusColors = { draft: 'bg-muted text-muted-foreground', scheduled: 'bg-accent-yellow/15 text-accent-yellow', sent: 'bg-accent-green/15 text-accent-green' };
const statusLabels = { draft: 'Черновик', scheduled: 'Запланировано', sent: 'Отправлено' };

const AdminNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState(notificationStore.getAll());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState<NotificationDraft | null>(null);
  const branches = branchStore.getAll();
  const groups = groupStore.getAll();

  const [form, setForm] = useState({ title: '', body: '', targeting: 'all' as NotificationTargeting, targetIds: [] as string[] });

  const handleCreate = () => {
    if (!form.title || !form.body) { toast.error('Заполните заголовок и текст'); return; }
    notificationStore.create({ ...form, status: 'draft', createdBy: 'user-admin-1' });
    setNotifications(notificationStore.getAll());
    setIsCreateOpen(false);
    setForm({ title: '', body: '', targeting: 'all', targetIds: [] });
    toast.success('Черновик создан');
  };

  const handleSend = (id: string) => {
    notificationStore.send(id);
    setNotifications(notificationStore.getAll());
    toast.success('Уведомление отправлено');
  };

  const handleDelete = () => {
    if (!selectedNotif) return;
    notificationStore.delete(selectedNotif.id);
    setNotifications(notificationStore.getAll());
    setIsDeleteOpen(false);
    setSelectedNotif(null);
    toast.success('Удалено');
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="font-display text-2xl font-bold">Уведомления</h1><p className="text-muted-foreground">Push-рассылки для пользователей</p></div>
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2"><Plus className="w-4 h-4" />Новое уведомление</Button>
      </div>

      <div className="space-y-3">
        {notifications.map((notif, i) => (
          <motion.div key={notif.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
            <GlassCard className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent-pink/15 flex items-center justify-center flex-shrink-0"><Bell className="w-5 h-5 text-accent-pink" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><h3 className="font-semibold truncate">{notif.title}</h3><Badge className={statusColors[notif.status]}>{statusLabels[notif.status]}</Badge></div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{notif.body}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span><Users className="w-3 h-3 inline mr-1" />{notificationTargetingLabels[notif.targeting]}</span>
                    <span><Calendar className="w-3 h-3 inline mr-1" />{format(notif.createdAt, 'd MMM', { locale: ru })}</span>
                    {notif.recipientCount && <span>{notif.recipientCount} получателей</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {notif.status === 'draft' && <Button size="sm" onClick={() => handleSend(notif.id)} className="gap-1"><Send className="w-3 h-3" />Отправить</Button>}
                  <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end"><DropdownMenuItem className="text-destructive" onClick={() => { setSelectedNotif(notif); setIsDeleteOpen(true); }}><Trash2 className="w-4 h-4 mr-2" />Удалить</DropdownMenuItem></DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
        {notifications.length === 0 && <GlassCard className="p-12 text-center"><Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">Нет уведомлений</p></GlassCard>}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent><DialogHeader><DialogTitle>Новое уведомление</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Заголовок *</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Заголовок push-уведомления" /></div>
            <div className="space-y-2"><Label>Текст *</Label><Textarea value={form.body} onChange={e => setForm({...form, body: e.target.value})} placeholder="Текст сообщения..." rows={3} /></div>
            <div className="space-y-2"><Label>Аудитория</Label><Select value={form.targeting} onValueChange={v => setForm({...form, targeting: v as NotificationTargeting})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(notificationTargetingLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setIsCreateOpen(false)}>Отмена</Button><Button onClick={handleCreate}>Создать черновик</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent><DialogHeader><DialogTitle>Удалить уведомление?</DialogTitle><DialogDescription>Это действие необратимо.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Отмена</Button><Button variant="destructive" onClick={handleDelete}>Удалить</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminNotifications;
