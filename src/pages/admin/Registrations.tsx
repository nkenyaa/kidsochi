import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { format, formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  Users, 
  UserPlus, 
  Link2, 
  UserCheck,
  Clock,
  TrendingUp,
  RefreshCw,
  Search,
  Filter,
  Baby,
  Calendar,
  Mail,
  Download,
  FileSpreadsheet,
  Send,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  RotateCcw,
  Ban,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { exportToCSV, exportToExcel, formatDateForExport } from '@/lib/export-utils';
import { toast } from 'sonner';

interface RegistrationStats {
  totalUsers: number;
  todayRegistrations: number;
  weekRegistrations: number;
  parentsWithChildren: number;
  pendingLinks: number;
  pendingInvitations: number;
}

interface UserRegistration {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  role: string;
  linked_children_count: number;
}

interface ParentChildLink {
  id: string;
  parent_id: string;
  child_id: string;
  relationship: string | null;
  created_at: string;
  parent_email: string;
  parent_name: string | null;
  child_name: string;
}

interface Invitation {
  id: string;
  email: string;
  child_id: string;
  child_name: string;
  status: string;
  created_at: string;
  expires_at: string;
  accepted_at: string | null;
  invited_by_name: string | null;
}

type TabType = 'registrations' | 'links' | 'invitations';

const AdminRegistrations: React.FC = () => {
  const [stats, setStats] = useState<RegistrationStats | null>(null);
  const [registrations, setRegistrations] = useState<UserRegistration[]>([]);
  const [links, setLinks] = useState<ParentChildLink[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<TabType>('registrations');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleResendInvitation = async (invitationId: string) => {
    setActionLoading(invitationId);
    try {
      const { data, error } = await supabase.functions.invoke('send-invitation', {
        body: { resend_invitation_id: invitationId }
      });

      if (error) throw error;
      
      toast.success('Приглашение отправлено повторно');
    } catch (error) {
      console.error('Error resending invitation:', error);
      toast.error('Ошибка при повторной отправке приглашения');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    setActionLoading(invitationId);
    try {
      const { error } = await supabase
        .from('parent_invitations')
        .update({ status: 'cancelled' })
        .eq('id', invitationId);

      if (error) throw error;
      
      toast.success('Приглашение отменено');
    } catch (error) {
      console.error('Error cancelling invitation:', error);
      toast.error('Ошибка при отмене приглашения');
    } finally {
      setActionLoading(null);
    }
  };
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch registrations with roles and child counts
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email, full_name, created_at')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch roles for each user
      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role');

      // Fetch parent-child links count
      const { data: parentChildren } = await supabase
        .from('parent_children')
        .select('parent_id');

      // Count children per parent
      const childCounts: Record<string, number> = {};
      parentChildren?.forEach(pc => {
        childCounts[pc.parent_id] = (childCounts[pc.parent_id] || 0) + 1;
      });

      // Build role map (user can have multiple roles, pick first non-parent or parent)
      const roleMap: Record<string, string> = {};
      roles?.forEach(r => {
        if (!roleMap[r.user_id] || r.role !== 'parent') {
          roleMap[r.user_id] = r.role;
        }
      });

      const registrationsData: UserRegistration[] = (profiles || []).map(p => ({
        id: p.id,
        email: p.email,
        full_name: p.full_name,
        created_at: p.created_at,
        role: roleMap[p.id] || 'parent',
        linked_children_count: childCounts[p.id] || 0,
      }));

      setRegistrations(registrationsData);

      // Fetch parent-child links with details
      const { data: linksData, error: linksError } = await supabase
        .from('parent_children')
        .select(`
          id,
          parent_id,
          child_id,
          relationship,
          created_at
        `)
        .order('created_at', { ascending: false });

      if (linksError) throw linksError;

      // Fetch parent profiles
      const parentIds = [...new Set(linksData?.map(l => l.parent_id) || [])];
      const { data: parentProfiles } = parentIds.length > 0 
        ? await supabase.from('profiles').select('id, email, full_name').in('id', parentIds)
        : { data: [] };

      // Fetch child names
      const childIds = [...new Set(linksData?.map(l => l.child_id) || [])];
      const { data: children } = childIds.length > 0
        ? await supabase.from('children').select('id, full_name').in('id', childIds)
        : { data: [] };

      const parentMap: Record<string, { email: string; full_name: string | null }> = {};
      parentProfiles?.forEach(p => {
        parentMap[p.id] = { email: p.email, full_name: p.full_name };
      });

      const childMap: Record<string, string> = {};
      children?.forEach(c => {
        childMap[c.id] = c.full_name;
      });

      const formattedLinks: ParentChildLink[] = (linksData || []).map(l => ({
        id: l.id,
        parent_id: l.parent_id,
        child_id: l.child_id,
        relationship: l.relationship,
        created_at: l.created_at,
        parent_email: parentMap[l.parent_id]?.email || 'Unknown',
        parent_name: parentMap[l.parent_id]?.full_name,
        child_name: childMap[l.child_id] || 'Unknown',
      }));

      setLinks(formattedLinks);

      // Fetch invitations
      const { data: invitationsData, error: invitationsError } = await supabase
        .from('parent_invitations')
        .select(`
          id,
          email,
          child_id,
          status,
          created_at,
          expires_at,
          accepted_at,
          invited_by
        `)
        .order('created_at', { ascending: false });

      if (invitationsError) throw invitationsError;

      // Fetch child names for invitations
      const invChildIds = [...new Set(invitationsData?.map(i => i.child_id) || [])];
      const { data: invChildren } = invChildIds.length > 0
        ? await supabase.from('children').select('id, full_name').in('id', invChildIds)
        : { data: [] };

      // Fetch inviter names
      const inviterIds = [...new Set(invitationsData?.filter(i => i.invited_by).map(i => i.invited_by!) || [])];
      const { data: inviters } = inviterIds.length > 0
        ? await supabase.from('profiles').select('id, full_name').in('id', inviterIds)
        : { data: [] };

      const invChildMap: Record<string, string> = {};
      invChildren?.forEach(c => {
        invChildMap[c.id] = c.full_name;
      });

      const inviterMap: Record<string, string> = {};
      inviters?.forEach(p => {
        inviterMap[p.id] = p.full_name || 'Неизвестно';
      });

      const formattedInvitations: Invitation[] = (invitationsData || []).map(i => ({
        id: i.id,
        email: i.email,
        child_id: i.child_id,
        child_name: invChildMap[i.child_id] || 'Unknown',
        status: i.status,
        created_at: i.created_at,
        expires_at: i.expires_at,
        accepted_at: i.accepted_at,
        invited_by_name: i.invited_by ? inviterMap[i.invited_by] : null,
      }));

      setInvitations(formattedInvitations);

      // Calculate stats
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

      const todayCount = registrationsData.filter(
        r => new Date(r.created_at) >= today
      ).length;

      const weekCount = registrationsData.filter(
        r => new Date(r.created_at) >= weekAgo
      ).length;

      const parentsWithKids = registrationsData.filter(
        r => r.role === 'parent' && r.linked_children_count > 0
      ).length;

      const parentsWithoutKids = registrationsData.filter(
        r => r.role === 'parent' && r.linked_children_count === 0
      ).length;

      const pendingInvs = formattedInvitations.filter(i => i.status === 'pending').length;

      setStats({
        totalUsers: registrationsData.length,
        todayRegistrations: todayCount,
        weekRegistrations: weekCount,
        parentsWithChildren: parentsWithKids,
        pendingLinks: parentsWithoutKids,
        pendingInvitations: pendingInvs,
      });
    } catch (error) {
      console.error('Error fetching registration data:', error);
      toast.error('Ошибка загрузки данных');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch and realtime subscriptions
  useEffect(() => {
    fetchData();

    // Subscribe to realtime changes
    const profilesChannel = supabase
      .channel('registrations-profiles')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          console.log('Profiles changed, refreshing...');
          fetchData();
        }
      )
      .subscribe();

    const linksChannel = supabase
      .channel('registrations-links')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'parent_children' },
        () => {
          console.log('Parent-child links changed, refreshing...');
          fetchData();
        }
      )
      .subscribe();

    const invitationsChannel = supabase
      .channel('registrations-invitations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'parent_invitations' },
        () => {
          console.log('Invitations changed, refreshing...');
          fetchData();
        }
      )
      .subscribe();

    const rolesChannel = supabase
      .channel('registrations-roles')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_roles' },
        () => {
          console.log('User roles changed, refreshing...');
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(profilesChannel);
      supabase.removeChannel(linksChannel);
      supabase.removeChannel(invitationsChannel);
      supabase.removeChannel(rolesChannel);
    };
  }, [fetchData]);

  const filteredRegistrations = registrations.filter(r => {
    const matchesSearch = 
      r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesRole = roleFilter === 'all' || r.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredLinks = links.filter(l =>
    l.parent_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.child_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.parent_name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  );

  const filteredInvitations = invitations.filter(i => {
    const matchesSearch = 
      i.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.child_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const roleLabels: Record<string, string> = {
    master: 'Мастер',
    admin: 'Админ',
    teacher: 'Учитель',
    parent: 'Родитель',
    student: 'Ученик',
  };

  const statusLabels: Record<string, string> = {
    pending: 'Ожидает',
    accepted: 'Принято',
    expired: 'Истекло',
    cancelled: 'Отменено',
  };

  const handleExport = (format: 'csv' | 'excel') => {
    const timestamp = new Date().toISOString().split('T')[0];
    
    if (activeTab === 'registrations') {
      const columns = [
        { key: 'full_name', label: 'Имя' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Роль', format: (v: unknown) => roleLabels[v as string] || String(v) },
        { key: 'linked_children_count', label: 'Кол-во детей', format: (v: unknown) => String(v ?? 0) },
        { key: 'created_at', label: 'Дата регистрации', format: (v: unknown) => formatDateForExport(v as string) },
      ];
      
      const filename = `registrations_${timestamp}`;
      
      if (format === 'csv') {
        exportToCSV(filteredRegistrations, columns, filename);
      } else {
        exportToExcel(filteredRegistrations, columns, filename);
      }
      
      toast.success(`Экспортировано ${filteredRegistrations.length} записей`);
    } else if (activeTab === 'links') {
      const columns = [
        { key: 'parent_name', label: 'Родитель' },
        { key: 'parent_email', label: 'Email родителя' },
        { key: 'child_name', label: 'Ребёнок' },
        { key: 'relationship', label: 'Тип связи', format: (v: unknown) => String(v || 'parent') },
        { key: 'created_at', label: 'Дата привязки', format: (v: unknown) => formatDateForExport(v as string) },
      ];
      
      const filename = `parent_child_links_${timestamp}`;
      
      if (format === 'csv') {
        exportToCSV(filteredLinks, columns, filename);
      } else {
        exportToExcel(filteredLinks, columns, filename);
      }
      
      toast.success(`Экспортировано ${filteredLinks.length} записей`);
    } else {
      const columns = [
        { key: 'email', label: 'Email' },
        { key: 'child_name', label: 'Ребёнок' },
        { key: 'status', label: 'Статус', format: (v: unknown) => statusLabels[v as string] || String(v) },
        { key: 'invited_by_name', label: 'Отправил' },
        { key: 'created_at', label: 'Дата отправки', format: (v: unknown) => formatDateForExport(v as string) },
        { key: 'expires_at', label: 'Истекает', format: (v: unknown) => formatDateForExport(v as string) },
        { key: 'accepted_at', label: 'Принято', format: (v: unknown) => v ? formatDateForExport(v as string) : '' },
      ];
      
      const filename = `invitations_${timestamp}`;
      
      if (format === 'csv') {
        exportToCSV(filteredInvitations, columns, filename);
      } else {
        exportToExcel(filteredInvitations, columns, filename);
      }
      
      toast.success(`Экспортировано ${filteredInvitations.length} записей`);
    }
  };

  const getRoleBadge = (role: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      master: { variant: 'destructive', label: 'Мастер' },
      admin: { variant: 'destructive', label: 'Админ' },
      teacher: { variant: 'default', label: 'Учитель' },
      parent: { variant: 'secondary', label: 'Родитель' },
      student: { variant: 'outline', label: 'Ученик' },
    };
    const config = variants[role] || { variant: 'secondary', label: role };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
      pending: { variant: 'secondary', icon: <Clock className="w-3 h-3 mr-1" /> },
      accepted: { variant: 'default', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
      expired: { variant: 'outline', icon: <AlertCircle className="w-3 h-3 mr-1" /> },
      cancelled: { variant: 'destructive', icon: <XCircle className="w-3 h-3 mr-1" /> },
    };
    const config = configs[status] || { variant: 'secondary', icon: null };
    return (
      <Badge variant={config.variant} className="flex items-center w-fit">
        {config.icon}
        {statusLabels[status] || status}
      </Badge>
    );
  };

  const statCards = [
    { 
      label: 'Всего пользователей', 
      value: stats?.totalUsers ?? 0, 
      icon: Users, 
      color: 'cyan' 
    },
    { 
      label: 'Сегодня', 
      value: stats?.todayRegistrations ?? 0, 
      icon: UserPlus, 
      color: 'green' 
    },
    { 
      label: 'За неделю', 
      value: stats?.weekRegistrations ?? 0, 
      icon: TrendingUp, 
      color: 'pink' 
    },
    { 
      label: 'С детьми', 
      value: stats?.parentsWithChildren ?? 0, 
      icon: UserCheck, 
      color: 'purple' 
    },
    { 
      label: 'Ожидают приглашения', 
      value: stats?.pendingInvitations ?? 0, 
      icon: Send, 
      color: 'yellow' 
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Мониторинг регистраций</h1>
          <p className="text-muted-foreground">Отслеживание пользователей и привязок</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2" disabled={isLoading}>
                <Download className="w-4 h-4" />
                Экспорт
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport('csv')}>
                <Download className="w-4 h-4 mr-2" />
                Скачать CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Скачать Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={fetchData} disabled={isLoading} variant="outline" className="gap-2">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Обновить
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  {isLoading ? (
                    <Skeleton className="h-8 w-12 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  )}
                </div>
                <div className={`w-10 h-10 rounded-xl bg-accent-${stat.color}/15 flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 text-accent-${stat.color}`} />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={activeTab === 'registrations' ? 'default' : 'outline'}
          onClick={() => setActiveTab('registrations')}
          className="gap-2"
        >
          <Users className="w-4 h-4" />
          Регистрации
          <Badge variant="secondary" className="ml-1">{registrations.length}</Badge>
        </Button>
        <Button
          variant={activeTab === 'links' ? 'default' : 'outline'}
          onClick={() => setActiveTab('links')}
          className="gap-2"
        >
          <Link2 className="w-4 h-4" />
          Привязки детей
          <Badge variant="secondary" className="ml-1">{links.length}</Badge>
        </Button>
        <Button
          variant={activeTab === 'invitations' ? 'default' : 'outline'}
          onClick={() => setActiveTab('invitations')}
          className="gap-2"
        >
          <Send className="w-4 h-4" />
          Приглашения
          <Badge variant="secondary" className="ml-1">{invitations.length}</Badge>
        </Button>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по email или имени..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          {activeTab === 'registrations' && (
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Все роли" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все роли</SelectItem>
                <SelectItem value="master">Мастер</SelectItem>
                <SelectItem value="admin">Админ</SelectItem>
                <SelectItem value="teacher">Учитель</SelectItem>
                <SelectItem value="parent">Родитель</SelectItem>
                <SelectItem value="student">Ученик</SelectItem>
              </SelectContent>
            </Select>
          )}
          {activeTab === 'invitations' && (
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Все статусы" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="pending">Ожидает</SelectItem>
                <SelectItem value="accepted">Принято</SelectItem>
                <SelectItem value="expired">Истекло</SelectItem>
                <SelectItem value="cancelled">Отменено</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      </GlassCard>

      {/* Data Table */}
      <GlassCard className="p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : activeTab === 'registrations' ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Пользователь</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Роль</TableHead>
                <TableHead className="text-center">
                  <Baby className="w-4 h-4 inline mr-1" />
                  Дети
                </TableHead>
                <TableHead>
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Дата
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRegistrations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Нет регистраций
                  </TableCell>
                </TableRow>
              ) : (
                filteredRegistrations.map((reg) => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-medium">
                      {reg.full_name || <span className="text-muted-foreground italic">Не указано</span>}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        {reg.email}
                      </div>
                    </TableCell>
                    <TableCell>{getRoleBadge(reg.role)}</TableCell>
                    <TableCell className="text-center">
                      {reg.linked_children_count > 0 ? (
                        <Badge variant="outline" className="bg-accent-green/10 text-accent-green border-accent-green/30">
                          {reg.linked_children_count}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{format(new Date(reg.created_at), 'dd.MM.yyyy HH:mm', { locale: ru })}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(reg.created_at), { addSuffix: true, locale: ru })}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        ) : activeTab === 'links' ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Родитель</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Ребёнок</TableHead>
                <TableHead>Связь</TableHead>
                <TableHead>Дата привязки</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLinks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Нет привязок
                  </TableCell>
                </TableRow>
              ) : (
                filteredLinks.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">
                      {link.parent_name || <span className="text-muted-foreground italic">Не указано</span>}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        {link.parent_email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Baby className="w-4 h-4 text-accent-pink" />
                        {link.child_name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {link.relationship || 'parent'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{format(new Date(link.created_at), 'dd.MM.yyyy HH:mm', { locale: ru })}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(link.created_at), { addSuffix: true, locale: ru })}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Ребёнок</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Отправил</TableHead>
                <TableHead>Дата отправки</TableHead>
                <TableHead>Истекает</TableHead>
                <TableHead className="w-[80px]">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvitations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    Нет приглашений
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvitations.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        {inv.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Baby className="w-4 h-4 text-accent-pink" />
                        {inv.child_name}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(inv.status)}</TableCell>
                    <TableCell>
                      {inv.invited_by_name || <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{format(new Date(inv.created_at), 'dd.MM.yyyy HH:mm', { locale: ru })}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(inv.created_at), { addSuffix: true, locale: ru })}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{format(new Date(inv.expires_at), 'dd.MM.yyyy HH:mm', { locale: ru })}</div>
                        {new Date(inv.expires_at) < new Date() && inv.status === 'pending' && (
                          <div className="text-xs text-destructive">Просрочено</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {inv.status !== 'accepted' && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={() => handleResendInvitation(inv.id)}
                              disabled={actionLoading === inv.id}
                            >
                              <RotateCcw className="w-4 h-4 mr-2" />
                              Отправить повторно
                            </DropdownMenuItem>
                            {inv.status === 'pending' && (
                              <DropdownMenuItem 
                                onClick={() => handleCancelInvitation(inv.id)}
                                disabled={actionLoading === inv.id}
                                className="text-destructive focus:text-destructive"
                              >
                                <Ban className="w-4 h-4 mr-2" />
                                Отменить
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </GlassCard>
    </div>
  );
};

export default AdminRegistrations;
