import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, UserCog, Search, Crown, User, GraduationCap, Users, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AdminLayout } from '@/components/admin';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { fetchAllUsers, assignRole, removeRole, type AdminUserData } from '@/services/admin/users';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

const roleLabels: Record<AppRole | 'master', string> = {
  admin: 'Администратор',
  teacher: 'Преподаватель',
  parent: 'Родитель',
  student: 'Ученик',
  master: 'Мастер',
};

const roleIcons: Record<AppRole | 'master', React.ReactNode> = {
  master: <Crown className="w-4 h-4" />,
  admin: <Shield className="w-4 h-4" />,
  teacher: <GraduationCap className="w-4 h-4" />,
  parent: <Users className="w-4 h-4" />,
  student: <User className="w-4 h-4" />,
};

const roleColors: Record<AppRole | 'master', string> = {
  master: 'bg-accent-yellow/15 text-accent-yellow border-accent-yellow/30',
  admin: 'bg-accent-pink/15 text-accent-pink border-accent-pink/30',
  teacher: 'bg-accent-purple/15 text-accent-purple border-accent-purple/30',
  parent: 'bg-accent-green/15 text-accent-green border-accent-green/30',
  student: 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30',
};

const AdminRoles: React.FC = () => {
  const { hasPermission, user } = useAuth();
  const canManageAdmins = hasPermission('manage_admins');
  
  const [users, setUsers] = useState<AdminUserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<AppRole | 'master' | 'all'>('all');
  
  const [selectedUser, setSelectedUser] = useState<AdminUserData | null>(null);
  const [selectedRole, setSelectedRole] = useState<AppRole | ''>('');
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);
  const [roleToRemove, setRoleToRemove] = useState<AppRole | null>(null);

  // Load users
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await fetchAllUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Ошибка загрузки пользователей');
    } finally {
      setLoading(false);
    }
  };

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = 
        u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || u.roles.includes(roleFilter as AppRole);
      
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  // Get initials
  const getInitials = (name: string | null, email: string) => {
    if (name) {
      const parts = name.split(' ');
      return parts.length > 1 
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();
    }
    return email.slice(0, 2).toUpperCase();
  };

  // Get primary role for display
  const getPrimaryRole = (roles: AppRole[]): AppRole | 'master' => {
    const priority: (AppRole | 'master')[] = ['master', 'admin', 'teacher', 'parent', 'student'];
    for (const role of priority) {
      if (roles.includes(role as AppRole)) return role;
    }
    return 'parent';
  };

  // Handle assign role
  const handleAssignRole = async () => {
    if (!selectedUser || !selectedRole) return;
    
    try {
      await assignRole(selectedUser.id, selectedRole);
      toast.success(`Роль "${roleLabels[selectedRole]}" назначена`);
      setIsAssignOpen(false);
      setSelectedUser(null);
      setSelectedRole('');
      loadUsers();
    } catch (error) {
      console.error('Error assigning role:', error);
      toast.error('Ошибка назначения роли');
    }
  };

  // Handle remove role
  const handleRemoveRole = async () => {
    if (!selectedUser || !roleToRemove) return;
    
    // Prevent removing own master role
    if (selectedUser.id === user?.id && roleToRemove === 'master') {
      toast.error('Нельзя убрать роль мастера у себя');
      return;
    }
    
    try {
      await removeRole(selectedUser.id, roleToRemove);
      toast.success(`Роль "${roleLabels[roleToRemove]}" удалена`);
      setIsRemoveOpen(false);
      setSelectedUser(null);
      setRoleToRemove(null);
      loadUsers();
    } catch (error) {
      console.error('Error removing role:', error);
      toast.error('Ошибка удаления роли');
    }
  };

  // Get available roles for assignment
  const getAvailableRoles = (currentRoles: AppRole[]): AppRole[] => {
    const allRoles: AppRole[] = canManageAdmins 
      ? ['admin', 'teacher', 'parent', 'student']
      : ['teacher', 'parent', 'student'];
    
    return allRoles.filter(r => !currentRoles.includes(r));
  };

  // Check if can manage user's role
  const canManageUserRole = (targetUser: AdminUserData, role: AppRole): boolean => {
    // Can't modify own master role
    if (targetUser.id === user?.id && role === 'master') return false;
    
    // Only master can modify admin roles
    if ((role === 'admin' || role === 'master') && !canManageAdmins) return false;
    
    return true;
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <UserCog className="w-6 h-6 text-primary" />
              Управление ролями
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {canManageAdmins 
                ? 'Полный доступ к управлению ролями (включая администраторов)'
                : 'Управление ролями преподавателей и родителей'}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по имени или email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as typeof roleFilter)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Фильтр по роли" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все роли</SelectItem>
              {canManageAdmins && <SelectItem value="master">Мастер</SelectItem>}
              <SelectItem value="admin">Администратор</SelectItem>
              <SelectItem value="teacher">Преподаватель</SelectItem>
              <SelectItem value="parent">Родитель</SelectItem>
              <SelectItem value="student">Ученик</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Users list */}
        <div className="grid gap-3">
          <AnimatePresence mode="popLayout">
            {filteredUsers.map((u) => {
              const primaryRole = getPrimaryRole(u.roles);
              const availableRoles = getAvailableRoles(u.roles);
              
              return (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  layout
                >
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={u.avatar_url || undefined} />
                          <AvatarFallback className={roleColors[primaryRole]}>
                            {getInitials(u.full_name, u.email)}
                          </AvatarFallback>
                        </Avatar>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium truncate">
                              {u.full_name || u.email}
                            </span>
                            {u.id === user?.id && (
                              <Badge variant="outline" className="text-xs">Вы</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {u.email}
                          </p>
                        </div>

                        {/* Roles */}
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          {u.roles.map((role) => (
                            <Badge
                              key={role}
                              variant="outline"
                              className={`${roleColors[role]} cursor-pointer hover:opacity-80 transition-opacity`}
                              onClick={() => {
                                if (canManageUserRole(u, role)) {
                                  setSelectedUser(u);
                                  setRoleToRemove(role);
                                  setIsRemoveOpen(true);
                                }
                              }}
                            >
                              {roleIcons[role]}
                              <span className="ml-1">{roleLabels[role]}</span>
                            </Badge>
                          ))}
                        </div>

                        {/* Add role button */}
                        {availableRoles.length > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedUser(u);
                              setIsAssignOpen(true);
                            }}
                          >
                            + Роль
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredUsers.length === 0 && (
            <Card className="p-8 text-center text-muted-foreground">
              Пользователи не найдены
            </Card>
          )}
        </div>
      </div>

      {/* Assign Role Dialog */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Назначить роль</DialogTitle>
            <DialogDescription>
              Выберите роль для пользователя {selectedUser?.full_name || selectedUser?.email}
            </DialogDescription>
          </DialogHeader>

          <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as AppRole)}>
            <SelectTrigger>
              <SelectValue placeholder="Выберите роль" />
            </SelectTrigger>
            <SelectContent>
              {selectedUser && getAvailableRoles(selectedUser.roles).map((role) => (
                <SelectItem key={role} value={role}>
                  <div className="flex items-center gap-2">
                    {roleIcons[role]}
                    {roleLabels[role]}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleAssignRole} disabled={!selectedRole}>
              Назначить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Role Dialog */}
      <Dialog open={isRemoveOpen} onOpenChange={setIsRemoveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Удалить роль
            </DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите удалить роль "{roleToRemove && roleLabels[roleToRemove]}" 
              у пользователя {selectedUser?.full_name || selectedUser?.email}?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRemoveOpen(false)}>
              Отмена
            </Button>
            <Button variant="destructive" onClick={handleRemoveRole}>
              Удалить роль
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminRoles;
