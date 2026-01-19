import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Plus,
  MoreVertical,
  Edit2,
  Trash2,
  Users,
  GraduationCap,
  Phone,
  Mail,
  Clock,
  ChevronDown,
  ChevronRight,
  Building2,
  UserPlus,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { toast } from 'sonner';
import { branchStore, groupStore, userStore, AdminBranch, AdminGroup } from '@/data/admin-store';

const AdminBranches: React.FC = () => {
  const [branches, setBranches] = useState(branchStore.getAll());
  const [groups, setGroups] = useState(groupStore.getAll());
  const [expandedBranch, setExpandedBranch] = useState<string | null>(null);
  const [isCreateBranchOpen, setIsCreateBranchOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<AdminBranch | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<AdminGroup | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'branch' | 'group'; id: string } | null>(null);

  const teachers = userStore.getTeachers();

  const [branchForm, setBranchForm] = useState({
    name: '',
    address: '',
    city: 'Сочи',
    phone: '',
    email: '',
    description: '',
    isActive: true,
  });

  const [groupForm, setGroupForm] = useState({
    name: '',
    branchId: '',
    ageMin: 3,
    ageMax: 4,
    maxCapacity: 12,
    teacherIds: [] as string[],
    isActive: true,
  });

  const refreshData = () => {
    setBranches(branchStore.getAll());
    setGroups(groupStore.getAll());
  };

  const handleCreateBranch = () => {
    if (!branchForm.name || !branchForm.address) {
      toast.error('Заполните название и адрес');
      return;
    }

    branchStore.create({
      ...branchForm,
      workingHours: {
        monday: { start: '09:00', end: '20:00' },
        tuesday: { start: '09:00', end: '20:00' },
        wednesday: { start: '09:00', end: '20:00' },
        thursday: { start: '09:00', end: '20:00' },
        friday: { start: '09:00', end: '20:00' },
        saturday: { start: '10:00', end: '18:00' },
        sunday: null,
      },
    });

    refreshData();
    setIsCreateBranchOpen(false);
    resetBranchForm();
    toast.success('Филиал создан');
  };

  const handleCreateGroup = () => {
    if (!groupForm.name || !groupForm.branchId) {
      toast.error('Заполните название и выберите филиал');
      return;
    }

    groupStore.create({
      ...groupForm,
      ageRange: { min: groupForm.ageMin, max: groupForm.ageMax },
      studentIds: [],
    });

    refreshData();
    setIsCreateGroupOpen(false);
    resetGroupForm();
    toast.success('Группа создана');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'branch') {
      branchStore.delete(deleteTarget.id);
    } else {
      groupStore.delete(deleteTarget.id);
    }

    refreshData();
    setIsDeleteOpen(false);
    setDeleteTarget(null);
    toast.success(deleteTarget.type === 'branch' ? 'Филиал удалён' : 'Группа удалена');
  };

  const handleAssignTeacher = (groupId: string, teacherId: string) => {
    groupStore.assignTeacher(groupId, teacherId);
    refreshData();
    toast.success('Преподаватель назначен');
  };

  const handleRemoveTeacher = (groupId: string, teacherId: string) => {
    groupStore.removeTeacher(groupId, teacherId);
    refreshData();
    toast.success('Преподаватель удалён из группы');
  };

  const resetBranchForm = () => {
    setBranchForm({
      name: '',
      address: '',
      city: 'Сочи',
      phone: '',
      email: '',
      description: '',
      isActive: true,
    });
  };

  const resetGroupForm = () => {
    setGroupForm({
      name: '',
      branchId: '',
      ageMin: 3,
      ageMax: 4,
      maxCapacity: 12,
      teacherIds: [],
      isActive: true,
    });
  };

  const getGroupsForBranch = (branchId: string) => groups.filter((g) => g.branchId === branchId);

  const getTeacherNames = (teacherIds: string[]) => {
    return teacherIds
      .map((id) => {
        const teacher = teachers.find((t) => t.id === id);
        return teacher ? `${teacher.firstName} ${teacher.lastName[0]}.` : null;
      })
      .filter(Boolean)
      .join(', ');
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Филиалы и группы</h1>
          <p className="text-muted-foreground">
            {branches.length} филиалов • {groups.length} групп
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsCreateGroupOpen(true)} className="gap-2">
            <Users className="w-4 h-4" />
            Новая группа
          </Button>
          <Button onClick={() => setIsCreateBranchOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Новый филиал
          </Button>
        </div>
      </div>

      {/* Branches List */}
      <div className="space-y-4">
        {branches.map((branch, index) => (
          <motion.div
            key={branch.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <GlassCard className="overflow-hidden">
              <Collapsible
                open={expandedBranch === branch.id}
                onOpenChange={(open) => setExpandedBranch(open ? branch.id : null)}
              >
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent-green/15 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-6 h-6 text-accent-green" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">{branch.name}</h3>
                        {!branch.isActive && (
                          <Badge variant="outline" className="text-muted-foreground">
                            Неактивен
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" />
                        {branch.address}, {branch.city}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {getGroupsForBranch(branch.id).length} групп
                        </span>
                        <span className="flex items-center gap-1">
                          <GraduationCap className="w-3 h-3" />
                          {branch.studentCount} учеников
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              expandedBranch === branch.id ? 'rotate-180' : ''
                            }`}
                          />
                        </Button>
                      </CollapsibleTrigger>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedBranch(branch)}>
                            <Edit2 className="w-4 h-4 mr-2" />
                            Редактировать
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setGroupForm({ ...groupForm, branchId: branch.id });
                              setIsCreateGroupOpen(true);
                            }}
                          >
                            <Users className="w-4 h-4 mr-2" />
                            Добавить группу
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setDeleteTarget({ type: 'branch', id: branch.id });
                              setIsDeleteOpen(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Удалить
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>

                <CollapsibleContent>
                  <Separator />
                  <div className="p-4 bg-muted/30">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-sm">Группы филиала</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setGroupForm({ ...groupForm, branchId: branch.id });
                          setIsCreateGroupOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Добавить
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {getGroupsForBranch(branch.id).map((group) => (
                        <div
                          key={group.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-background"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{group.name}</p>
                              <Badge variant="secondary" className="text-xs">
                                {group.ageRange.min}-{group.ageRange.max} лет
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {group.studentIds.length}/{group.maxCapacity} учеников
                              {group.teacherIds.length > 0 && (
                                <> • {getTeacherNames(group.teacherIds)}</>
                              )}
                            </p>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setSelectedGroup(group)}>
                                <Edit2 className="w-4 h-4 mr-2" />
                                Редактировать
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setSelectedGroup(group)}>
                                <UserPlus className="w-4 h-4 mr-2" />
                                Назначить преподавателя
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => {
                                  setDeleteTarget({ type: 'group', id: group.id });
                                  setIsDeleteOpen(true);
                                }}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Удалить
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      ))}
                      {getGroupsForBranch(branch.id).length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          Нет групп в этом филиале
                        </p>
                      )}
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Create Branch Dialog */}
      <Dialog open={isCreateBranchOpen} onOpenChange={setIsCreateBranchOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Новый филиал</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Название *</Label>
              <Input
                value={branchForm.name}
                onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                placeholder="Kids Academy ..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Город</Label>
                <Input
                  value={branchForm.city}
                  onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Телефон</Label>
                <Input
                  value={branchForm.phone}
                  onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
                  placeholder="+7 (862) ..."
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Адрес *</Label>
              <Input
                value={branchForm.address}
                onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                placeholder="ул. ..."
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={branchForm.email}
                onChange={(e) => setBranchForm({ ...branchForm, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Описание</Label>
              <Textarea
                value={branchForm.description}
                onChange={(e) => setBranchForm({ ...branchForm, description: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateBranchOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleCreateBranch}>Создать</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Group Dialog */}
      <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Новая группа</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Название *</Label>
              <Input
                value={groupForm.name}
                onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                placeholder="Звёздочки"
              />
            </div>
            <div className="space-y-2">
              <Label>Филиал *</Label>
              <Select
                value={groupForm.branchId}
                onValueChange={(v) => setGroupForm({ ...groupForm, branchId: v })}
              >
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
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Возраст от</Label>
                <Input
                  type="number"
                  min={1}
                  max={18}
                  value={groupForm.ageMin}
                  onChange={(e) => setGroupForm({ ...groupForm, ageMin: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>до</Label>
                <Input
                  type="number"
                  min={1}
                  max={18}
                  value={groupForm.ageMax}
                  onChange={(e) => setGroupForm({ ...groupForm, ageMax: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Макс. уч.</Label>
                <Input
                  type="number"
                  min={1}
                  max={30}
                  value={groupForm.maxCapacity}
                  onChange={(e) => setGroupForm({ ...groupForm, maxCapacity: parseInt(e.target.value) })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateGroupOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleCreateGroup}>Создать</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Group Sheet */}
      <Sheet open={!!selectedGroup} onOpenChange={(open) => !open && setSelectedGroup(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Группа: {selectedGroup?.name}</SheetTitle>
            <SheetDescription>Управление группой и преподавателями</SheetDescription>
          </SheetHeader>
          <div className="mt-6 space-y-6">
            <div>
              <h4 className="font-medium mb-3">Преподаватели</h4>
              <div className="space-y-2">
                {selectedGroup?.teacherIds.map((teacherId) => {
                  const teacher = teachers.find((t) => t.id === teacherId);
                  return teacher ? (
                    <div
                      key={teacherId}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <span>
                        {teacher.firstName} {teacher.lastName}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleRemoveTeacher(selectedGroup.id, teacherId)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Добавить преподавателя</h4>
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {teachers
                    .filter((t) => !selectedGroup?.teacherIds.includes(t.id))
                    .map((teacher) => (
                      <Button
                        key={teacher.id}
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() =>
                          selectedGroup && handleAssignTeacher(selectedGroup.id, teacher.id)
                        }
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        {teacher.firstName} {teacher.lastName}
                      </Button>
                    ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Удалить {deleteTarget?.type === 'branch' ? 'филиал' : 'группу'}?
            </DialogTitle>
            <DialogDescription>Это действие необратимо.</DialogDescription>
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

export default AdminBranches;
