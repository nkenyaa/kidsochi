import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Baby,
  Search,
  Users,
  Plus,
  Calendar,
  Filter,
  UserPlus,
  Loader2,
  Edit2,
  Trash2,
  Link2,
  Unlink,
  Mail,
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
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
import { differenceInYears } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { fetchAllGroups, type GroupData } from '@/services/admin/groups';
import { 
  assignChildToGroup, 
  linkParentToChild, 
  unlinkParentFromChild, 
  getParentChildLinks 
} from '@/services/admin/assignments';
import { fetchAllUsers, type AdminUserData } from '@/services/admin/users';
import { InviteParentDialog } from '@/components/admin/InviteParentDialog';
interface ChildData {
  id: string;
  full_name: string;
  avatar_url: string | null;
  birth_date: string | null;
  group_id: string | null;
  medical_notes: string | null;
  created_at: string;
}

interface ParentChildLink {
  parent_id: string;
  child_id: string;
  relationship: string | null;
}

export default function AdminChildren() {
  const [children, setChildren] = useState<ChildData[]>([]);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [parents, setParents] = useState<AdminUserData[]>([]);
  const [parentLinks, setParentLinks] = useState<ParentChildLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<string>('all');
  
  // Dialog states
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [parentDialogOpen, setParentDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [selectedParentId, setSelectedParentId] = useState<string>('');
  const [selectedRelationship, setSelectedRelationship] = useState<string>('parent');
  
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
      const [childrenData, groupsData, usersData, linksData] = await Promise.all([
        supabase
          .from('children')
          .select('*')
          .order('full_name'),
        fetchAllGroups(),
        fetchAllUsers(),
        getParentChildLinks(),
      ]);

      if (childrenData.error) throw childrenData.error;
      setChildren(childrenData.data || []);
      setGroups(groupsData);
      // Filter users who have parent role
      setParents(usersData.filter(u => u.roles.includes('parent')));
      setParentLinks(linksData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  }

  // Get parents linked to a specific child
  const getLinkedParents = (childId: string) => {
    const linkedParentIds = parentLinks
      .filter(link => link.child_id === childId)
      .map(link => ({ parentId: link.parent_id, relationship: link.relationship }));
    
    return linkedParentIds.map(({ parentId, relationship }) => {
      const parent = parents.find(p => p.id === parentId);
      return parent ? { ...parent, relationship } : null;
    }).filter(Boolean) as (AdminUserData & { relationship: string | null })[];
  };

  // Get available parents for linking (not already linked to this child)
  const getAvailableParents = (childId: string) => {
    const linkedParentIds = parentLinks
      .filter(link => link.child_id === childId)
      .map(link => link.parent_id);
    
    return parents.filter(p => !linkedParentIds.includes(p.id));
  };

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
      setParentLinks((prev) => prev.filter((l) => l.child_id !== selectedChild.id));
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

  async function handleLinkParent() {
    if (!selectedChild || !selectedParentId) return;

    try {
      setSaving(true);
      await linkParentToChild(selectedParentId, selectedChild.id, selectedRelationship);
      
      setParentLinks((prev) => [
        ...prev,
        { parent_id: selectedParentId, child_id: selectedChild.id, relationship: selectedRelationship },
      ]);
      
      toast.success('Родитель привязан');
      setSelectedParentId('');
      setSelectedRelationship('parent');
    } catch (error) {
      console.error('Error linking parent:', error);
      toast.error('Ошибка привязки родителя');
    } finally {
      setSaving(false);
    }
  }

  async function handleUnlinkParent(parentId: string) {
    if (!selectedChild) return;

    try {
      setSaving(true);
      await unlinkParentFromChild(parentId, selectedChild.id);
      
      setParentLinks((prev) => 
        prev.filter((l) => !(l.parent_id === parentId && l.child_id === selectedChild.id))
      );
      
      toast.success('Родитель отвязан');
    } catch (error) {
      console.error('Error unlinking parent:', error);
      toast.error('Ошибка отвязки родителя');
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
                const linkedParents = getLinkedParents(child.id);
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
                        <div className="flex items-start gap-4">
                          <Avatar className="h-12 w-12 mt-1">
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
                            
                            {/* Linked Parents */}
                            {linkedParents.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                <span className="text-xs text-muted-foreground">Родители:</span>
                                {linkedParents.map((parent) => (
                                  <Badge 
                                    key={parent.id} 
                                    variant="outline" 
                                    className="text-xs py-0.5"
                                  >
                                    <Link2 className="w-3 h-3 mr-1" />
                                    {parent.full_name || parent.email}
                                    {parent.relationship && parent.relationship !== 'parent' && (
                                      <span className="ml-1 text-muted-foreground">
                                        ({parent.relationship})
                                      </span>
                                    )}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedChild(child);
                                setSelectedParentId('');
                                setSelectedRelationship('parent');
                                setParentDialogOpen(true);
                              }}
                            >
                              <Link2 className="w-4 h-4 mr-1" />
                              Родители
                              {linkedParents.length > 0 && (
                                <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                                  {linkedParents.length}
                                </Badge>
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedChild(child);
                                setInviteDialogOpen(true);
                              }}
                            >
                              <Mail className="w-4 h-4 mr-1" />
                              Пригласить
                            </Button>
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

      {/* Parent Links Dialog */}
      <Dialog open={parentDialogOpen} onOpenChange={setParentDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Управление родителями</DialogTitle>
            <DialogDescription>
              Привяжите или отвяжите родителей от {selectedChild?.full_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Linked parents list */}
            <div>
              <Label className="mb-2 block">Привязанные родители</Label>
              {selectedChild && getLinkedParents(selectedChild.id).length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">
                  Нет привязанных родителей
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedChild && getLinkedParents(selectedChild.id).map((parent) => (
                    <div 
                      key={parent.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={parent.avatar_url || undefined} />
                          <AvatarFallback className="text-xs">
                            {getInitials(parent.full_name || parent.email)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">
                            {parent.full_name || parent.email}
                          </p>
                          {parent.relationship && (
                            <p className="text-xs text-muted-foreground">
                              {parent.relationship === 'parent' ? 'Родитель' : 
                               parent.relationship === 'mother' ? 'Мама' :
                               parent.relationship === 'father' ? 'Папа' :
                               parent.relationship === 'guardian' ? 'Опекун' :
                               parent.relationship}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleUnlinkParent(parent.id)}
                        disabled={saving}
                      >
                        <Unlink className="w-4 h-4 mr-1" />
                        Отвязать
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add new parent */}
            {selectedChild && getAvailableParents(selectedChild.id).length > 0 && (
              <div className="pt-4 border-t">
                <Label className="mb-2 block">Добавить родителя</Label>
                <div className="flex flex-col gap-3">
                  <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите родителя" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedChild && getAvailableParents(selectedChild.id).map((parent) => (
                        <SelectItem key={parent.id} value={parent.id}>
                          {parent.full_name || parent.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedRelationship} onValueChange={setSelectedRelationship}>
                    <SelectTrigger>
                      <SelectValue placeholder="Тип связи" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="parent">Родитель</SelectItem>
                      <SelectItem value="mother">Мама</SelectItem>
                      <SelectItem value="father">Папа</SelectItem>
                      <SelectItem value="guardian">Опекун</SelectItem>
                      <SelectItem value="grandparent">Бабушка/Дедушка</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    onClick={handleLinkParent}
                    disabled={!selectedParentId || saving}
                    className="w-full"
                  >
                    {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    <UserPlus className="w-4 h-4 mr-2" />
                    Привязать родителя
                  </Button>
                </div>
              </div>
            )}

            {selectedChild && getAvailableParents(selectedChild.id).length === 0 && parents.length > 0 && (
              <p className="text-sm text-muted-foreground pt-4 border-t">
                Все доступные родители уже привязаны к этому ребёнку
              </p>
            )}

            {parents.length === 0 && (
              <p className="text-sm text-muted-foreground pt-4 border-t">
                Нет пользователей с ролью "Родитель". Назначьте роль на странице пользователей.
              </p>
            )}
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setParentDialogOpen(false)}
            >
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invite Parent Dialog */}
      {selectedChild && (
        <InviteParentDialog
          open={inviteDialogOpen}
          onOpenChange={setInviteDialogOpen}
          childId={selectedChild.id}
          childName={selectedChild.full_name}
        />
      )}
    </AdminLayout>
  );
}
