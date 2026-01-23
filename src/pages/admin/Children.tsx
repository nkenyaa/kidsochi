import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Baby,
  Search,
  Users,
  Plus,
  X,
  Calendar,
  Filter,
  UserPlus,
  Loader2,
  Edit2,
  Trash2,
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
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
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { format, differenceInYears } from 'date-fns';
import { ru } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { fetchAllGroups, type GroupData } from '@/services/admin/groups';
import { assignChildToGroup, getChildrenWithGroups } from '@/services/admin/assignments';

interface ChildData {
  id: string;
  full_name: string;
  avatar_url: string | null;
  birth_date: string | null;
  group_id: string | null;
  medical_notes: string | null;
  created_at: string;
}

export default function AdminChildren() {
  const [children, setChildren] = useState<ChildData[]>([]);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<string>('all');
  
  // Dialog states
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  
  // Create form state
  const [newChildName, setNewChildName] = useState('');
  const [newChildBirthDate, setNewChildBirthDate] = useState('');
  const [newChildGroupId, setNewChildGroupId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [childrenData, groupsData] = await Promise.all([
        supabase
          .from('children')
          .select('*')
          .order('full_name'),
        fetchAllGroups(),
      ]);

      if (childrenData.error) throw childrenData.error;
      setChildren(childrenData.data || []);
      setGroups(groupsData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  }

  const filteredChildren = useMemo(() => {
    return children.filter((child) => {
      const matchesSearch = child.full_name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesGroup =
        filterGroup === 'all' ||
        (filterGroup === 'unassigned' && !child.group_id) ||
        child.group_id === filterGroup;
      return matchesSearch && matchesGroup;
    });
  }, [children, searchQuery, filterGroup]);

  const getGroupName = (groupId: string | null) => {
    if (!groupId) return 'Не назначена';
    const group = groups.find((g) => g.id === groupId);
    return group?.name || 'Неизвестная группа';
  };

  const getAge = (birthDate: string | null) => {
    if (!birthDate) return null;
    return differenceInYears(new Date(), new Date(birthDate));
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  async function handleAssignGroup() {
    if (!selectedChild) return;

    try {
      setSaving(true);
      await assignChildToGroup(
        selectedChild.id,
        selectedGroupId === 'none' ? null : selectedGroupId
      );
      
      setChildren((prev) =>
        prev.map((c) =>
          c.id === selectedChild.id
            ? { ...c, group_id: selectedGroupId === 'none' ? null : selectedGroupId }
            : c
        )
      );
      
      toast.success('Группа назначена');
      setAssignDialogOpen(false);
      setSelectedChild(null);
    } catch (error) {
      console.error('Error assigning group:', error);
      toast.error('Ошибка назначения группы');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateChild() {
    if (!newChildName.trim()) {
      toast.error('Введите имя ребёнка');
      return;
    }

    try {
      setSaving(true);
      const { data, error } = await supabase
        .from('children')
        .insert({
          full_name: newChildName.trim(),
          birth_date: newChildBirthDate || null,
          group_id: newChildGroupId || null,
        })
        .select()
        .single();

      if (error) throw error;

      setChildren((prev) => [...prev, data]);
      toast.success('Ребёнок добавлен');
      setCreateDialogOpen(false);
      setNewChildName('');
      setNewChildBirthDate('');
      setNewChildGroupId('');
    } catch (error) {
      console.error('Error creating child:', error);
      toast.error('Ошибка создания');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteChild() {
    if (!selectedChild) return;

    try {
      setSaving(true);
      const { error } = await supabase
        .from('children')
        .delete()
        .eq('id', selectedChild.id);

      if (error) throw error;

      setChildren((prev) => prev.filter((c) => c.id !== selectedChild.id));
      toast.success('Ребёнок удалён');
      setDeleteDialogOpen(false);
      setSelectedChild(null);
    } catch (error) {
      console.error('Error deleting child:', error);
      toast.error('Ошибка удаления');
    } finally {
      setSaving(false);
    }
  }

  const stats = useMemo(() => {
    const total = children.length;
    const assigned = children.filter((c) => c.group_id).length;
    const unassigned = total - assigned;
    return { total, assigned, unassigned };
  }, [children]);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Baby className="w-7 h-7 text-primary" />
              Дети и группы
            </h1>
            <p className="text-muted-foreground mt-1">
              Управление детьми и назначение в группы
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Добавить ребёнка
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Baby className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-sm text-muted-foreground">Всего детей</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-green-500/10">
                  <Users className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.assigned}</p>
                  <p className="text-sm text-muted-foreground">В группах</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-orange-500/10">
                  <UserPlus className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.unassigned}</p>
                  <p className="text-sm text-muted-foreground">Без группы</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по имени..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterGroup} onValueChange={setFilterGroup}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Фильтр по группе" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все дети</SelectItem>
              <SelectItem value="unassigned">Без группы</SelectItem>
              {groups.map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Children List */}
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {filteredChildren.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Baby className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">
                    {searchQuery || filterGroup !== 'all'
                      ? 'Дети не найдены'
                      : 'Нет добавленных детей'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredChildren.map((child) => {
                const age = getAge(child.birth_date);
                return (
                  <motion.div
                    key={child.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    layout
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="py-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={child.avatar_url || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {getInitials(child.full_name)}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate">
                              {child.full_name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              {age !== null && (
                                <span className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {age} {age === 1 ? 'год' : age < 5 ? 'года' : 'лет'}
                                </span>
                              )}
                              <Badge
                                variant={child.group_id ? 'default' : 'secondary'}
                                className={!child.group_id ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' : ''}
                              >
                                <Users className="w-3 h-3 mr-1" />
                                {getGroupName(child.group_id)}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedChild(child);
                                setSelectedGroupId(child.group_id || 'none');
                                setAssignDialogOpen(true);
                              }}
                            >
                              <Edit2 className="w-4 h-4 mr-1" />
                              Группа
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => {
                                setSelectedChild(child);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Assign Group Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Назначить группу</DialogTitle>
            <DialogDescription>
              Выберите группу для {selectedChild?.full_name}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="group-select">Группа</Label>
            <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
              <SelectTrigger id="group-select" className="mt-2">
                <SelectValue placeholder="Выберите группу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Без группы</SelectItem>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.name}
                    {group.age_range && ` (${group.age_range})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAssignDialogOpen(false)}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button onClick={handleAssignGroup} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Child Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Добавить ребёнка</DialogTitle>
            <DialogDescription>
              Введите данные нового ребёнка
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="child-name">Имя и фамилия</Label>
              <Input
                id="child-name"
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                placeholder="Иван Иванов"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="child-birthdate">Дата рождения</Label>
              <Input
                id="child-birthdate"
                type="date"
                value={newChildBirthDate}
                onChange={(e) => setNewChildBirthDate(e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="child-group">Группа (необязательно)</Label>
              <Select value={newChildGroupId} onValueChange={setNewChildGroupId}>
                <SelectTrigger id="child-group" className="mt-2">
                  <SelectValue placeholder="Выберите группу" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Без группы</SelectItem>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                      {group.age_range && ` (${group.age_range})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button onClick={handleCreateChild} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Добавить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить ребёнка?</DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите удалить {selectedChild?.full_name}? Это действие нельзя отменить.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteChild}
              disabled={saving}
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
