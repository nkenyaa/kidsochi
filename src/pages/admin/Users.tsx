import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Mail,
  Phone,
  Link2,
  QrCode,
  Copy,
  Check,
  X,
  Edit2,
  Trash2,
  UserPlus,
  ChevronDown,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { userStore, groupStore, branchStore, roleLabels, AdminUser } from '@/data/admin-store';
import { UserRole } from '@/types';

const roleColors: Record<UserRole, string> = {
  guest: 'bg-muted text-muted-foreground',
  parent: 'bg-accent-green/15 text-accent-green',
  student: 'bg-accent-cyan/15 text-accent-cyan',
  teacher: 'bg-accent-purple/15 text-accent-purple',
  admin: 'bg-accent-pink/15 text-accent-pink',
  master: 'bg-accent-yellow/15 text-accent-yellow',
};

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState(userStore.getAll());
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'parent' as UserRole,
    branchId: '',
    isActive: true,
  });

  const groups = groupStore.getAll();
  const branches = branchStore.getAll();

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.firstName.toLowerCase().includes(search.toLowerCase()) ||
        user.lastName.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const handleCreate = () => {
    if (!formData.firstName || !formData.lastName) {
      toast.error('Заполните обязательные поля');
      return;
    }

    const newUser = userStore.create({
      ...formData,
      avatar: undefined,
      linkedChildren: [],
      linkedParents: [],
      groupIds: [],
    });

    setUsers(userStore.getAll());
    setIsCreateOpen(false);
    resetForm();
    toast.success('Пользователь создан');
  };

  const handleUpdate = () => {
    if (!selectedUser) return;

    userStore.update(selectedUser.id, formData);
    setUsers(userStore.getAll());
    setSelectedUser(null);
    resetForm();
    toast.success('Данные обновлены');
  };

  const handleDelete = () => {
    if (!selectedUser) return;

    userStore.delete(selectedUser.id);
    setUsers(userStore.getAll());
    setIsDeleteOpen(false);
    setSelectedUser(null);
    toast.success('Пользователь удалён');
  };

  const handleCopyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    toast.success('Код скопирован');
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: 'parent',
      branchId: '',
      isActive: true,
    });
  };

  const openEdit = (user: AdminUser) => {
    setSelectedUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      branchId: user.branchId || '',
      isActive: user.isActive,
    });
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase();
  };

  const getLinkedInfo = (user: AdminUser) => {
    if (user.role === 'parent' && user.linkedChildren?.length) {
      const children = user.linkedChildren
        .map((id) => users.find((u) => u.id === id))
        .filter(Boolean)
        .map((c) => `${c!.firstName} ${c!.lastName[0]}.`)
        .join(', ');
      return `Дети: ${children}`;
    }
    if (user.role === 'student' && user.groupIds?.length) {
      const groupNames = user.groupIds
        .map((id) => groups.find((g) => g.id === id)?.name)
        .filter(Boolean)
        .join(', ');
      return `Группы: ${groupNames}`;
    }
    if (user.role === 'teacher' && user.groupIds?.length) {
      return `Групп: ${user.groupIds.length}`;
    }
    return null;
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Пользователи</h1>
          <p className="text-muted-foreground">
            Всего: {users.length} • Активных: {users.filter((u) => u.isActive).length}
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Добавить
        </Button>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по имени или email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as UserRole | 'all')}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Все роли" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все роли</SelectItem>
              {Object.entries(roleLabels).map(([role, label]) => (
                <SelectItem key={role} value={role}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </GlassCard>

      {/* Users List */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {filteredUsers.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.02 }}
            >
              <GlassCard className="p-4">
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className="bg-accent-cyan/15 text-accent-cyan font-medium">
                      {getInitials(user.firstName, user.lastName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      {!user.isActive && (
                        <Badge variant="outline" className="text-muted-foreground">
                          Неактивен
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {user.email && (
                        <span className="flex items-center gap-1 truncate">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </span>
                      )}
                    </div>
                    {getLinkedInfo(user) && (
                      <p className="text-xs text-muted-foreground mt-1">{getLinkedInfo(user)}</p>
                    )}
                  </div>

                  <div className="hidden sm:flex items-center gap-2">
                    <Badge className={roleColors[user.role]}>{roleLabels[user.role]}</Badge>
                    {user.inviteCode && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyInviteCode(user.inviteCode!)}
                        className="gap-1"
                      >
                        <Link2 className="w-3 h-3" />
                        {user.inviteCode}
                      </Button>
                    )}
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(user)}>
                        <Edit2 className="w-4 h-4 mr-2" />
                        Редактировать
                      </DropdownMenuItem>
                      {user.role === 'parent' && (
                        <DropdownMenuItem onClick={() => { setSelectedUser(user); setIsLinkOpen(true); }}>
                          <UserPlus className="w-4 h-4 mr-2" />
                          Привязать ребёнка
                        </DropdownMenuItem>
                      )}
                      {user.inviteCode && (
                        <>
                          <DropdownMenuItem onClick={() => handleCopyInviteCode(user.inviteCode!)}>
                            <Copy className="w-4 h-4 mr-2" />
                            Копировать код
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <QrCode className="w-4 h-4 mr-2" />
                            QR-код
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => { setSelectedUser(user); setIsDeleteOpen(true); }}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredUsers.length === 0 && (
          <GlassCard className="p-12 text-center">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Пользователи не найдены</p>
          </GlassCard>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Новый пользователь</DialogTitle>
            <DialogDescription>Создайте аккаунт для нового пользователя</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Имя *</Label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="Иван"
                />
              </div>
              <div className="space-y-2">
                <Label>Фамилия *</Label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Петров"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="user@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Телефон</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+7 (999) 123-45-67"
              />
            </div>
            <div className="space-y-2">
              <Label>Роль</Label>
              <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v as UserRole })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleLabels).map(([role, label]) => (
                    <SelectItem key={role} value={role}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(formData.role === 'teacher' || formData.role === 'student') && (
              <div className="space-y-2">
                <Label>Филиал</Label>
                <Select value={formData.branchId} onValueChange={(v) => setFormData({ ...formData, branchId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите филиал" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleCreate}>Создать</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Sheet */}
      <Sheet open={!!selectedUser && !isLinkOpen && !isDeleteOpen} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Редактирование</SheetTitle>
            <SheetDescription>
              {selectedUser?.firstName} {selectedUser?.lastName}
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Имя</Label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Фамилия</Label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Телефон</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Роль</Label>
              <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v as UserRole })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleLabels).map(([role, label]) => (
                    <SelectItem key={role} value={role}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label>Активен</Label>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
            </div>
            <Separator />
            <Button onClick={handleUpdate} className="w-full">
              Сохранить
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Link Child Dialog */}
      <Dialog open={isLinkOpen} onOpenChange={setIsLinkOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Привязать ребёнка</DialogTitle>
            <DialogDescription>
              Выберите ученика для привязки к родителю {selectedUser?.firstName} {selectedUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[300px]">
            <div className="space-y-2">
              {userStore.getStudents().map((student) => (
                <Button
                  key={student.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    if (selectedUser) {
                      userStore.linkParentChild(selectedUser.id, student.id);
                      setUsers(userStore.getAll());
                      setIsLinkOpen(false);
                      toast.success('Ребёнок привязан');
                    }
                  }}
                >
                  {student.firstName} {student.lastName}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить пользователя?</DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите удалить {selectedUser?.firstName} {selectedUser?.lastName}?
              Это действие необратимо.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Отмена
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
