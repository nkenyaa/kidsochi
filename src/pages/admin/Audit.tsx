import React, { useState } from 'react';
import { FileText, Filter, Search, User, Calendar, Shield, Image, Bell, Users } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { auditStore, auditActionLabels, AuditAction, AuditLogEntry } from '@/data/admin-store';

const actionIcons: Partial<Record<AuditAction, React.ElementType>> = {
  view_child_data: User, role_change: Shield, user_create: Users, media_approve: Image, notification_send: Bell,
};
const actionColors: Partial<Record<AuditAction, string>> = {
  view_child_data: 'cyan', role_change: 'pink', user_create: 'green', user_delete: 'pink', media_approve: 'purple', consent_update: 'yellow',
};

const AdminAudit: React.FC = () => {
  const [logs] = useState(auditStore.getRecent(100));
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<AuditAction | 'all'>('all');

  const filtered = logs.filter(log => {
    const matchesSearch = log.userName.toLowerCase().includes(search.toLowerCase()) || 
      log.entityName?.toLowerCase().includes(search.toLowerCase()) || 
      auditActionLabels[log.action].toLowerCase().includes(search.toLowerCase());
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const getIcon = (action: AuditAction) => actionIcons[action] || FileText;
  const getColor = (action: AuditAction) => actionColors[action] || 'muted';

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div><h1 className="font-display text-2xl font-bold">Журнал аудита</h1><p className="text-muted-foreground">История важных действий в системе</p></div>

      <GlassCard className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Поиск..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <Select value={actionFilter} onValueChange={v => setActionFilter(v as AuditAction | 'all')}>
            <SelectTrigger className="w-full sm:w-[200px]"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="Все действия" /></SelectTrigger>
            <SelectContent><SelectItem value="all">Все действия</SelectItem>{Object.entries(auditActionLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </GlassCard>

      <div className="space-y-2">
        {filtered.map(log => {
          const Icon = getIcon(log.action);
          const color = getColor(log.action);
          return (
            <GlassCard key={log.id} className="p-4">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl bg-accent-${color}/15 flex items-center justify-center flex-shrink-0`}><Icon className={`w-5 h-5 text-accent-${color}`} /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><p className="font-medium">{auditActionLabels[log.action]}</p><Badge variant="outline">{log.userRole}</Badge></div>
                  <p className="text-sm text-muted-foreground mt-1">{log.userName} {log.entityName && `• ${log.entityName}`}</p>
                  {log.details && <p className="text-xs text-muted-foreground mt-1">{log.details}</p>}
                </div>
                <div className="text-right text-xs text-muted-foreground whitespace-nowrap">
                  <p>{format(log.createdAt, 'd MMM', { locale: ru })}</p>
                  <p>{format(log.createdAt, 'HH:mm')}</p>
                </div>
              </div>
            </GlassCard>
          );
        })}
        {filtered.length === 0 && <GlassCard className="p-12 text-center"><FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">Записи не найдены</p></GlassCard>}
      </div>
    </div>
  );
};

export default AdminAudit;
