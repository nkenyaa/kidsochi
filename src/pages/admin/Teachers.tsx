import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Search,
  Users,
  Building2,
  Filter,
  Baby,
  UserPlus,
  CheckSquare,
  Plus,
  Loader2,
  Link2,
  Unlink,
  Star,
  Pencil,
  Trash2,
  MoreVertical,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { fetchAllGroups, fetchAllBranches, createGroup, updateGroup, deleteGroup, type GroupData, type BranchData } from '@/services/admin/groups';
import { 
  assignTeacherToGroup, 
  removeTeacherFromGroup, 
  getTeacherAssignments,
  getChildrenWithGroups 
} from '@/services/admin/assignments';
import { fetchAllUsers, type AdminUserData } from '@/services/admin/users';

interface ChildData {
  id: string;
  full_name: string;
  group_id: string | null;
}

interface TeacherGroupAssignment {
  teacher_id: string;
  group_id: string;
  is_primary: boolean;
}

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<AdminUserData[]>([]);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [children, setChildren] = useState<ChildData[]>([]);
  const [assignments, setAssignments] = useState<TeacherGroupAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>('all');

  // Bulk assignment state
  const [bulkAssignDialogOpen, setBulkAssignDialogOpen] = useState(false);
  const [selectedTeachersForBulk, setSelectedTeachersForBulk] = useState<string[]>([]);
  const [selectedGroupsForBulk, setSelectedGroupsForBulk] = useState<string[]>([]);
  
  // Dialog states
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [createGroupDialogOpen, setCreateGroupDialogOpen] = useState(false);
  const [editGroupDialogOpen, setEditGroupDialogOpen] = useState(false);
  const [deleteGroupDialogOpen, setDeleteGroupDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<AdminUserData | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [isPrimaryTeacher, setIsPrimaryTeacher] = useState(false);
  const [saving, setSaving] = useState(false);
  const [groupToEdit, setGroupToEdit] = useState<GroupData | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<GroupData | null>(null);
  
  // Create/Edit group form state
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupAgeRange, setNewGroupAgeRange] = useState('');
  const [newGroupCapacity, setNewGroupCapacity] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [usersData, groupsData, branchesData, assignmentsData, childrenData] = await Promise.all([
        fetchAllUsers(),
        fetchAllGroups(),
        fetchAllBranches(),
        getTeacherAssignments(),
        getChildrenWithGroups(),
      ]);

      // Filter users who have teacher role
      setTeachers(usersData.filter(u => u.roles.includes('teacher')));
      setGroups(groupsData);
      setBranches(branchesData);
      setAssignments(assignmentsData);
      setChildren(childrenData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  }

  // Get children count per group
  const getChildrenCountByGroup = (groupId: string) => {
    return children.filter(c => c.group_id === groupId).length;
  };

  // Get teachers count per group  
  const getTeachersCountByGroup = (groupId: string) => {
    return assignments.filter(a => a.group_id === groupId).length;
  };

  // Filter groups by selected branch
  const filteredGroups = useMemo(() => {
    if (selectedBranchFilter === 'all') return groups;
    return groups.filter(g => g.branch_id === selectedBranchFilter);
  }, [groups, selectedBranchFilter]);

  // Helper to get branch name
  const getBranchName = (branchId: string | null) => {
    if (!branchId) return null;
    return branches.find(b => b.id === branchId)?.name || null;
  };

  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      const name = teacher.full_name || teacher.email;
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase());
      
      // If branch filter is active, filter teachers by their assigned groups
      if (selectedBranchFilter !== 'all') {
        const teacherAssignments = assignments.filter(a => a.teacher_id === teacher.id);
        const hasGroupInBranch = teacherAssignments.some(a => {
          const group = groups.find(g => g.id === a.group_id);
          return group?.branch_id === selectedBranchFilter;
        });
        return matchesSearch && hasGroupInBranch;
      }
      
      return matchesSearch;
    });
  }, [teachers, searchQuery, selectedBranchFilter, assignments, groups]);

  // Get groups assigned to a specific teacher
  const getAssignedGroups = (teacherId: string) => {
    const teacherAssignments = assignments.filter(a => a.teacher_id === teacherId);
    return teacherAssignments.map(a => {
      const group = groups.find(g => g.id === a.group_id);
      return group ? { ...group, is_primary: a.is_primary } : null;
    }).filter(Boolean) as (GroupData & { is_primary: boolean })[];
  };

  // Get available groups for a teacher (not already assigned)
  const getAvailableGroups = (teacherId: string) => {
    const assignedGroupIds = assignments
      .filter(a => a.teacher_id === teacherId)
      .map(a => a.group_id);
    return groups.filter(g => !assignedGroupIds.includes(g.id));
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
    if (!selectedTeacher || !selectedGroupId) return;

    try {
      setSaving(true);
      await assignTeacherToGroup(selectedTeacher.id, selectedGroupId, isPrimaryTeacher);
      
      setAssignments((prev) => [
        ...prev,
        { teacher_id: selectedTeacher.id, group_id: selectedGroupId, is_primary: isPrimaryTeacher },
      ]);
      
      toast.success('Группа назначена');
      setSelectedGroupId('');
      setIsPrimaryTeacher(false);
    } catch (error) {
      console.error('Error assigning group:', error);
      toast.error('Ошибка назначения группы');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveGroup(teacherId: string, groupId: string) {
    try {
      setSaving(true);
      await removeTeacherFromGroup(teacherId, groupId);
      
      setAssignments((prev) => 
        prev.filter((a) => !(a.teacher_id === teacherId && a.group_id === groupId))
      );
      
      toast.success('Назначение удалено');
    } catch (error) {
      console.error('Error removing group:', error);
      toast.error('Ошибка удаления назначения');
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkAssign() {
    if (selectedTeachersForBulk.length === 0 || selectedGroupsForBulk.length === 0) {
      toast.error('Выберите учителей и группы');
      return;
    }

    try {
      setSaving(true);
      const newAssignments: TeacherGroupAssignment[] = [];
      
      for (const teacherId of selectedTeachersForBulk) {
        for (const groupId of selectedGroupsForBulk) {
          // Check if already assigned
          const exists = assignments.some(a => a.teacher_id === teacherId && a.group_id === groupId);
          if (!exists) {
            await assignTeacherToGroup(teacherId, groupId, false);
            newAssignments.push({ teacher_id: teacherId, group_id: groupId, is_primary: false });
          }
        }
      }

      setAssignments((prev) => [...prev, ...newAssignments]);
      toast.success(`Назначено ${newAssignments.length} связей`);
      setBulkAssignDialogOpen(false);
      setSelectedTeachersForBulk([]);
      setSelectedGroupsForBulk([]);
    } catch (error) {
      console.error('Error bulk assigning:', error);
      toast.error('Ошибка массового назначения');
    } finally {
      setSaving(false);
    }
  }

  function toggleTeacherForBulk(teacherId: string) {
    setSelectedTeachersForBulk((prev) =>
      prev.includes(teacherId)
        ? prev.filter((id) => id !== teacherId)
        : [...prev, teacherId]
    );
  }

  function toggleGroupForBulk(groupId: string) {
    setSelectedGroupsForBulk((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  }

  async function handleCreateGroup() {
    if (!newGroupName.trim()) {
      toast.error('Введите название группы');
      return;
    }

    try {
      setSaving(true);
      const newGroup = await createGroup({
        name: newGroupName.trim(),
        age_range: newGroupAgeRange || undefined,
        capacity: newGroupCapacity ? parseInt(newGroupCapacity) : undefined,
      });
      
      setGroups((prev) => [...prev, newGroup].sort((a, b) => a.name.localeCompare(b.name)));
      toast.success('Группа создана');
      setCreateGroupDialogOpen(false);
      setNewGroupName('');
      setNewGroupAgeRange('');
      setNewGroupCapacity('');
    } catch (error) {
      console.error('Error creating group:', error);
      toast.error('Ошибка создания группы');
    } finally {
      setSaving(false);
    }
  }

  async function handleEditGroup() {
    if (!groupToEdit || !newGroupName.trim()) {
      toast.error('Введите название группы');
      return;
    }

    try {
      setSaving(true);
      await updateGroup(groupToEdit.id, {
        name: newGroupName.trim(),
        age_range: newGroupAgeRange || null,
        capacity: newGroupCapacity ? parseInt(newGroupCapacity) : null,
      });
      
      setGroups((prev) => 
        prev.map((g) => 
          g.id === groupToEdit.id 
            ? { ...g, name: newGroupName.trim(), age_range: newGroupAgeRange || null, capacity: newGroupCapacity ? parseInt(newGroupCapacity) : null }
            : g
        ).sort((a, b) => a.name.localeCompare(b.name))
      );
      toast.success('Группа обновлена');
      setEditGroupDialogOpen(false);
      setGroupToEdit(null);
      setNewGroupName('');
      setNewGroupAgeRange('');
      setNewGroupCapacity('');
    } catch (error) {
      console.error('Error updating group:', error);
      toast.error('Ошибка обновления группы');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteGroup() {
    if (!groupToDelete) return;

    try {
      setSaving(true);
      await deleteGroup(groupToDelete.id);
      
      // Remove from local state
      setGroups((prev) => prev.filter((g) => g.id !== groupToDelete.id));
      // Remove any assignments for this group
      setAssignments((prev) => prev.filter((a) => a.group_id !== groupToDelete.id));
      
      toast.success('Группа удалена');
      setDeleteGroupDialogOpen(false);
      setGroupToDelete(null);
    } catch (error) {
      console.error('Error deleting group:', error);
      toast.error('Ошибка удаления группы');
    } finally {
      setSaving(false);
    }
  }

  function openEditGroupDialog(group: GroupData) {
    setGroupToEdit(group);
    setNewGroupName(group.name);
    setNewGroupAgeRange(group.age_range || '');
    setNewGroupCapacity(group.capacity?.toString() || '');
    setEditGroupDialogOpen(true);
  }

  function openDeleteGroupDialog(group: GroupData) {
    setGroupToDelete(group);
    setDeleteGroupDialogOpen(true);
  }

  const stats = useMemo(() => {
    const total = teachers.length;
    const assigned = new Set(assignments.map(a => a.teacher_id)).size;
    const unassigned = total - assigned;
    return { total, assigned, unassigned };
  }, [teachers, assignments]);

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
              <GraduationCap className="w-7 h-7 text-primary" />
              Учителя и группы
            </h1>
            <p className="text-muted-foreground mt-1">
              Назначение учителей в группы
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setBulkAssignDialogOpen(true)} className="gap-2">
              <UserPlus className="w-4 h-4" />
              Массовое назначение
            </Button>
            <Button onClick={() => setCreateGroupDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Создать группу
            </Button>
          </div>
        </div>

        {/* Branch Filter & Groups Section */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <h2 className="font-semibold flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Группы ({filteredGroups.length}{selectedBranchFilter !== 'all' ? ` из ${groups.length}` : ''})
              </h2>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <Select value={selectedBranchFilter} onValueChange={setSelectedBranchFilter}>
                  <SelectTrigger className="w-[200px]">
                    <Building2 className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Все филиалы" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все филиалы</SelectItem>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {filteredGroups.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredGroups.map((group) => {
                  const branchName = getBranchName(group.branch_id);
                  const childrenCount = getChildrenCountByGroup(group.id);
                  const teachersCount = getTeachersCountByGroup(group.id);
                  return (
                    <div
                      key={group.id}
                      className="flex flex-col gap-2 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group/card border"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{group.name}</span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover/card:opacity-100 transition-opacity">
                              <MoreVertical className="w-3.5 h-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditGroupDialog(group)}>
                              <Pencil className="w-4 h-4 mr-2" />
                              Редактировать
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => openDeleteGroupDialog(group)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Удалить
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {branchName && (
                          <Badge variant="outline" className="text-xs">
                            <Building2 className="w-3 h-3 mr-1" />
                            {branchName}
                          </Badge>
                        )}
                        {group.age_range && (
                          <Badge variant="secondary" className="text-xs">
                            {group.age_range}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Baby className="w-3.5 h-3.5" />
                          {childrenCount} {childrenCount === 1 ? 'ребёнок' : childrenCount < 5 ? 'ребёнка' : 'детей'}
                        </span>
                        <span className="flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5" />
                          {teachersCount} {teachersCount === 1 ? 'учитель' : teachersCount < 5 ? 'учителя' : 'учителей'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                {selectedBranchFilter !== 'all' 
                  ? 'Нет групп в выбранном филиале'
                  : 'Группы не созданы'}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-sm text-muted-foreground">Всего учителей</p>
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
                  <p className="text-sm text-muted-foreground">С группами</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-orange-500/10">
                  <GraduationCap className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.unassigned}</p>
                  <p className="text-sm text-muted-foreground">Без групп</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Поиск учителя..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Teachers List */}
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {filteredTeachers.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'Учителя не найдены'
                      : 'Нет пользователей с ролью «Учитель»'}
                  </p>
                  {!searchQuery && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Назначьте роль на странице пользователей
                    </p>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredTeachers.map((teacher) => {
                const assignedGroups = getAssignedGroups(teacher.id);
                return (
                  <motion.div
                    key={teacher.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    layout
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="py-4">
                        <div className="flex items-start gap-4">
                          <Avatar className="h-12 w-12 mt-1">
                            <AvatarImage src={teacher.avatar_url || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {getInitials(teacher.full_name || teacher.email)}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate">
                              {teacher.full_name || teacher.email}
                            </h3>
                            {teacher.full_name && (
                              <p className="text-sm text-muted-foreground truncate">
                                {teacher.email}
                              </p>
                            )}
                            
                            {/* Assigned Groups */}
                            {assignedGroups.length > 0 ? (
                              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                {assignedGroups.map((group) => (
                                  <Badge 
                                    key={group.id} 
                                    variant={group.is_primary ? 'default' : 'outline'}
                                    className="text-xs py-0.5"
                                  >
                                    {group.is_primary && (
                                      <Star className="w-3 h-3 mr-1 fill-current" />
                                    )}
                                    <Users className="w-3 h-3 mr-1" />
                                    {group.name}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground mt-2">
                                Нет назначенных групп
                              </p>
                            )}
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedTeacher(teacher);
                              setSelectedGroupId('');
                              setIsPrimaryTeacher(false);
                              setAssignDialogOpen(true);
                            }}
                          >
                            <Link2 className="w-4 h-4 mr-1" />
                            Группы
                            {assignedGroups.length > 0 && (
                              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                                {assignedGroups.length}
                              </Badge>
                            )}
                          </Button>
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

      {/* Assign Groups Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Управление группами</DialogTitle>
            <DialogDescription>
              Назначьте группы для {selectedTeacher?.full_name || selectedTeacher?.email}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Assigned groups list */}
            <div>
              <Label className="mb-2 block">Назначенные группы</Label>
              {selectedTeacher && getAssignedGroups(selectedTeacher.id).length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">
                  Нет назначенных групп
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedTeacher && getAssignedGroups(selectedTeacher.id).map((group) => (
                    <div 
                      key={group.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg ${group.is_primary ? 'bg-primary/10' : 'bg-muted'}`}>
                          <Users className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium flex items-center gap-1">
                            {group.name}
                            {group.is_primary && (
                              <Star className="w-3 h-3 text-primary fill-primary" />
                            )}
                          </p>
                          {group.age_range && (
                            <p className="text-xs text-muted-foreground">
                              {group.age_range}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleRemoveGroup(selectedTeacher!.id, group.id)}
                        disabled={saving}
                      >
                        <Unlink className="w-4 h-4 mr-1" />
                        Убрать
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add new group */}
            {selectedTeacher && getAvailableGroups(selectedTeacher.id).length > 0 && (
              <div className="pt-4 border-t">
                <Label className="mb-2 block">Добавить группу</Label>
                <div className="flex flex-col gap-3">
                  <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите группу" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedTeacher && getAvailableGroups(selectedTeacher.id).map((group) => (
                        <SelectItem key={group.id} value={group.id}>
                          {group.name}
                          {group.age_range && ` (${group.age_range})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="primary-teacher" className="text-sm">
                      Основной учитель группы
                    </Label>
                    <Switch
                      id="primary-teacher"
                      checked={isPrimaryTeacher}
                      onCheckedChange={setIsPrimaryTeacher}
                    />
                  </div>

                  <Button
                    onClick={handleAssignGroup}
                    disabled={!selectedGroupId || saving}
                    className="w-full"
                  >
                    {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    <Plus className="w-4 h-4 mr-2" />
                    Назначить группу
                  </Button>
                </div>
              </div>
            )}

            {selectedTeacher && getAvailableGroups(selectedTeacher.id).length === 0 && groups.length > 0 && (
              <p className="text-sm text-muted-foreground pt-4 border-t">
                Все доступные группы уже назначены этому учителю
              </p>
            )}

            {groups.length === 0 && (
              <div className="pt-4 border-t space-y-3">
                <p className="text-sm text-muted-foreground">
                  Нет созданных групп.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setCreateGroupDialogOpen(true)}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Создать группу
                </Button>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAssignDialogOpen(false)}
            >
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Group Dialog */}
      <Dialog open={createGroupDialogOpen} onOpenChange={setCreateGroupDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Создать группу</DialogTitle>
            <DialogDescription>
              Добавьте новую группу для назначения учителей
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="group-name">Название группы</Label>
              <Input
                id="group-name"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Например: Звёздочки"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="group-age">Возрастной диапазон</Label>
              <Input
                id="group-age"
                value={newGroupAgeRange}
                onChange={(e) => setNewGroupAgeRange(e.target.value)}
                placeholder="Например: 3-4 года"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="group-capacity">Вместимость</Label>
              <Input
                id="group-capacity"
                type="number"
                value={newGroupCapacity}
                onChange={(e) => setNewGroupCapacity(e.target.value)}
                placeholder="20"
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateGroupDialogOpen(false)}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button onClick={handleCreateGroup} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Group Dialog */}
      <Dialog open={editGroupDialogOpen} onOpenChange={setEditGroupDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Редактировать группу</DialogTitle>
            <DialogDescription>
              Измените данные группы
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-group-name">Название группы</Label>
              <Input
                id="edit-group-name"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Например: Звёздочки"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="edit-group-age">Возрастной диапазон</Label>
              <Input
                id="edit-group-age"
                value={newGroupAgeRange}
                onChange={(e) => setNewGroupAgeRange(e.target.value)}
                placeholder="Например: 3-4 года"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="edit-group-capacity">Вместимость</Label>
              <Input
                id="edit-group-capacity"
                type="number"
                value={newGroupCapacity}
                onChange={(e) => setNewGroupCapacity(e.target.value)}
                placeholder="20"
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditGroupDialogOpen(false);
                setGroupToEdit(null);
                setNewGroupName('');
                setNewGroupAgeRange('');
                setNewGroupCapacity('');
              }}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button onClick={handleEditGroup} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Group Confirmation */}
      <AlertDialog open={deleteGroupDialogOpen} onOpenChange={setDeleteGroupDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить группу?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить группу «{groupToDelete?.name}»? 
              Это действие нельзя отменить. Все назначения учителей на эту группу будут удалены.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGroup}
              disabled={saving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Assignment Dialog */}
      <Dialog open={bulkAssignDialogOpen} onOpenChange={(open) => {
        setBulkAssignDialogOpen(open);
        if (!open) {
          setSelectedTeachersForBulk([]);
          setSelectedGroupsForBulk([]);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-primary" />
              Массовое назначение
            </DialogTitle>
            <DialogDescription>
              Выберите учителей и группы для массового назначения
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid md:grid-cols-2 gap-6 py-4">
            {/* Teachers selection */}
            <div>
              <Label className="mb-3 block font-semibold">
                Учителя ({selectedTeachersForBulk.length} выбрано)
              </Label>
              <div className="space-y-2 max-h-[300px] overflow-y-auto border rounded-lg p-2">
                {teachers.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Нет доступных учителей
                  </p>
                ) : (
                  teachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer"
                      onClick={() => toggleTeacherForBulk(teacher.id)}
                    >
                      <Checkbox
                        checked={selectedTeachersForBulk.includes(teacher.id)}
                        onCheckedChange={() => toggleTeacherForBulk(teacher.id)}
                      />
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={teacher.avatar_url || undefined} />
                        <AvatarFallback className="text-xs">
                          {(teacher.full_name || teacher.email).slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {teacher.full_name || teacher.email}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {teachers.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    if (selectedTeachersForBulk.length === teachers.length) {
                      setSelectedTeachersForBulk([]);
                    } else {
                      setSelectedTeachersForBulk(teachers.map(t => t.id));
                    }
                  }}
                >
                  {selectedTeachersForBulk.length === teachers.length ? 'Снять всё' : 'Выбрать всех'}
                </Button>
              )}
            </div>

            {/* Groups selection */}
            <div>
              <Label className="mb-3 block font-semibold">
                Группы ({selectedGroupsForBulk.length} выбрано)
              </Label>
              <div className="space-y-2 max-h-[300px] overflow-y-auto border rounded-lg p-2">
                {groups.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Нет доступных групп
                  </p>
                ) : (
                  groups.map((group) => (
                    <div
                      key={group.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer"
                      onClick={() => toggleGroupForBulk(group.id)}
                    >
                      <Checkbox
                        checked={selectedGroupsForBulk.includes(group.id)}
                        onCheckedChange={() => toggleGroupForBulk(group.id)}
                      />
                      <div className="p-1.5 rounded-lg bg-primary/10">
                        <Users className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{group.name}</p>
                        {group.age_range && (
                          <p className="text-xs text-muted-foreground">{group.age_range}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              {groups.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    if (selectedGroupsForBulk.length === groups.length) {
                      setSelectedGroupsForBulk([]);
                    } else {
                      setSelectedGroupsForBulk(groups.map(g => g.id));
                    }
                  }}
                >
                  {selectedGroupsForBulk.length === groups.length ? 'Снять всё' : 'Выбрать все'}
                </Button>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setBulkAssignDialogOpen(false);
                setSelectedTeachersForBulk([]);
                setSelectedGroupsForBulk([]);
              }}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button
              onClick={handleBulkAssign}
              disabled={saving || selectedTeachersForBulk.length === 0 || selectedGroupsForBulk.length === 0}
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Назначить ({selectedTeachersForBulk.length} × {selectedGroupsForBulk.length})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
