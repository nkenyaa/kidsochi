import React, { useState, useEffect } from 'react';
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

const AdminRegistrations: React.FC = () => {
  const [stats, setStats] = useState<RegistrationStats | null>(null);
  const [registrations, setRegistrations] = useState<UserRegistration[]>([]);
  const [links, setLinks] = useState<ParentChildLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'registrations' | 'links'>('registrations');

  const fetchData = async () => {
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
      const { data: parentProfiles } = await supabase
        .from('profiles')
        .select('id, email, full_name')
        .in('id', parentIds);

      // Fetch child names
      const childIds = [...new Set(linksData?.map(l => l.child_id) || [])];
      const { data: children } = await supabase
        .from('children')
        .select('id, full_name')
        .in('id', childIds);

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

      setStats({
        totalUsers: registrationsData.length,
        todayRegistrations: todayCount,
        weekRegistrations: weekCount,
        parentsWithChildren: parentsWithKids,
        pendingLinks: parentsWithoutKids,
      });
    } catch (error) {
      console.error('Error fetching registration data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  const roleLabels: Record<string, string> = {
    master: 'Мастер',
    admin: 'Админ',
    teacher: 'Учитель',
    parent: 'Родитель',
    student: 'Ученик',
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
    } else {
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
      label: 'Без детей', 
      value: stats?.pendingLinks ?? 0, 
      icon: Clock, 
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
      <div className="flex gap-2">
        <Button
          variant={activeTab === 'registrations' ? 'default' : 'outline'}
          onClick={() => setActiveTab('registrations')}
          className="gap-2"
        >
          <Users className="w-4 h-4" />
          Регистрации
        </Button>
        <Button
          variant={activeTab === 'links' ? 'default' : 'outline'}
          onClick={() => setActiveTab('links')}
          className="gap-2"
        >
          <Link2 className="w-4 h-4" />
          Привязки детей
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
        ) : (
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
        )}
      </GlassCard>
    </div>
  );
};

export default AdminRegistrations;
