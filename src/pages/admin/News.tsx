import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Newspaper,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Pin,
  AlertTriangle,
  Globe,
  Lock,
  Building2,
  Users,
  Calendar,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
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
} from '@/components/ui/sheet';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { newsStore, branchStore, groupStore, NewsItem, NewsTargeting, targetingLabels } from '@/data/admin-store';

const targetingIcons: Record<NewsTargeting, React.ElementType> = {
  public: Globe,
  internal: Lock,
  branch: Building2,
  group: Users,
};

const AdminNews: React.FC = () => {
  const [news, setNews] = useState(newsStore.getAll());
  const [search, setSearch] = useState('');
  const [targetingFilter, setTargetingFilter] = useState<NewsTargeting | 'all'>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const branches = branchStore.getAll();
  const groups = groupStore.getAll();

  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    targeting: 'public' as NewsTargeting,
    targetIds: [] as string[],
    isPinned: false,
    isUrgent: false,
    isPublished: false,
  });

  const filteredNews = news.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.content.toLowerCase().includes(search.toLowerCase());
    const matchesTargeting = targetingFilter === 'all' || item.targeting === targetingFilter;
    return matchesSearch && matchesTargeting;
  });

  const refreshData = () => setNews(newsStore.getAll());

  const handleCreate = () => {
    if (!form.title || !form.content) {
      toast.error('Заполните заголовок и содержание');
      return;
    }

    newsStore.create({
      ...form,
      authorId: 'user-admin-1',
      authorName: 'Анна Директорова',
      publishedAt: form.isPublished ? new Date() : undefined,
    });

    refreshData();
    setIsCreateOpen(false);
    resetForm();
    toast.success('Новость создана');
  };

  const handleUpdate = () => {
    if (!selectedNews) return;

    newsStore.update(selectedNews.id, {
      ...form,
      publishedAt: form.isPublished && !selectedNews.isPublished ? new Date() : selectedNews.publishedAt,
    });

    refreshData();
    setSelectedNews(null);
    resetForm();
    toast.success('Новость обновлена');
  };

  const handleDelete = () => {
    if (!selectedNews) return;

    newsStore.delete(selectedNews.id);
    refreshData();
    setIsDeleteOpen(false);
    setSelectedNews(null);
    toast.success('Новость удалена');
  };

  const handleTogglePublish = (item: NewsItem) => {
    newsStore.update(item.id, {
      isPublished: !item.isPublished,
      publishedAt: !item.isPublished ? new Date() : item.publishedAt,
    });
    refreshData();
    toast.success(item.isPublished ? 'Снято с публикации' : 'Опубликовано');
  };

  const handleTogglePin = (item: NewsItem) => {
    newsStore.update(item.id, { isPinned: !item.isPinned });
    refreshData();
    toast.success(item.isPinned ? 'Откреплено' : 'Закреплено');
  };

  const resetForm = () => {
    setForm({
      title: '',
      content: '',
      excerpt: '',
      targeting: 'public',
      targetIds: [],
      isPinned: false,
      isUrgent: false,
      isPublished: false,
    });
  };

  const openEdit = (item: NewsItem) => {
    setSelectedNews(item);
    setForm({
      title: item.title,
      content: item.content,
      excerpt: item.excerpt,
      targeting: item.targeting,
      targetIds: item.targetIds,
      isPinned: item.isPinned,
      isUrgent: item.isUrgent,
      isPublished: item.isPublished,
    });
  };

  const getTargetNames = (item: NewsItem) => {
    if (item.targeting === 'branch') {
      return item.targetIds
        .map((id) => branches.find((b) => b.id === id)?.name)
        .filter(Boolean)
        .join(', ');
    }
    if (item.targeting === 'group') {
      return item.targetIds
        .map((id) => groups.find((g) => g.id === id)?.name)
        .filter(Boolean)
        .join(', ');
    }
    return null;
  };

  const TargetIcon = ({ targeting }: { targeting: NewsTargeting }) => {
    const Icon = targetingIcons[targeting];
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Новости</h1>
          <p className="text-muted-foreground">
            Всего: {news.length} • Опубликовано: {news.filter((n) => n.isPublished).length}
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Новая публикация
        </Button>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по заголовку..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={targetingFilter}
            onValueChange={(v) => setTargetingFilter(v as NewsTargeting | 'all')}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Все типы" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все типы</SelectItem>
              {Object.entries(targetingLabels).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </GlassCard>

      {/* News List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredNews.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.02 }}
            >
              <GlassCard className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold truncate">{item.title}</h3>
                      {item.isPinned && (
                        <Badge variant="secondary" className="gap-1">
                          <Pin className="w-3 h-3" />
                          Закреплено
                        </Badge>
                      )}
                      {item.isUrgent && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Срочно
                        </Badge>
                      )}
                      {!item.isPublished && (
                        <Badge variant="outline">Черновик</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {item.excerpt || item.content.substring(0, 100)}...
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <TargetIcon targeting={item.targeting} />
                        {targetingLabels[item.targeting]}
                        {getTargetNames(item) && `: ${getTargetNames(item)}`}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.publishedAt
                          ? format(item.publishedAt, 'd MMM yyyy', { locale: ru })
                          : 'Не опубликовано'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {item.viewCount}
                      </span>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(item)}>
                        <Edit2 className="w-4 h-4 mr-2" />
                        Редактировать
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleTogglePublish(item)}>
                        {item.isPublished ? (
                          <>
                            <EyeOff className="w-4 h-4 mr-2" />
                            Снять с публикации
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4 mr-2" />
                            Опубликовать
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleTogglePin(item)}>
                        <Pin className="w-4 h-4 mr-2" />
                        {item.isPinned ? 'Открепить' : 'Закрепить'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => {
                          setSelectedNews(item);
                          setIsDeleteOpen(true);
                        }}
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

        {filteredNews.length === 0 && (
          <GlassCard className="p-12 text-center">
            <Newspaper className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Новости не найдены</p>
          </GlassCard>
        )}
      </div>

      {/* Create/Edit Sheet */}
      <Sheet
        open={isCreateOpen || (!!selectedNews && !isDeleteOpen)}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateOpen(false);
            setSelectedNews(null);
            resetForm();
          }
        }}
      >
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{selectedNews ? 'Редактирование' : 'Новая публикация'}</SheetTitle>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-120px)] pr-4">
            <div className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label>Заголовок *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Заголовок новости"
                />
              </div>
              <div className="space-y-2">
                <Label>Краткое описание</Label>
                <Textarea
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Анонс для списка..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Содержание *</Label>
                <Textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Полный текст новости..."
                  rows={6}
                />
              </div>

              <div className="space-y-2">
                <Label>Таргетинг</Label>
                <Select
                  value={form.targeting}
                  onValueChange={(v) => setForm({ ...form, targeting: v as NewsTargeting, targetIds: [] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(targetingLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {form.targeting === 'branch' && (
                <div className="space-y-2">
                  <Label>Выберите филиалы</Label>
                  <div className="space-y-2 max-h-[150px] overflow-y-auto">
                    {branches.map((branch) => (
                      <div key={branch.id} className="flex items-center gap-2">
                        <Checkbox
                          checked={form.targetIds.includes(branch.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setForm({ ...form, targetIds: [...form.targetIds, branch.id] });
                            } else {
                              setForm({ ...form, targetIds: form.targetIds.filter((id) => id !== branch.id) });
                            }
                          }}
                        />
                        <span className="text-sm">{branch.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {form.targeting === 'group' && (
                <div className="space-y-2">
                  <Label>Выберите группы</Label>
                  <div className="space-y-2 max-h-[150px] overflow-y-auto">
                    {groups.map((group) => (
                      <div key={group.id} className="flex items-center gap-2">
                        <Checkbox
                          checked={form.targetIds.includes(group.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setForm({ ...form, targetIds: [...form.targetIds, group.id] });
                            } else {
                              setForm({ ...form, targetIds: form.targetIds.filter((id) => id !== group.id) });
                            }
                          }}
                        />
                        <span className="text-sm">{group.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <Label>Закрепить</Label>
                  <Switch
                    checked={form.isPinned}
                    onCheckedChange={(checked) => setForm({ ...form, isPinned: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Срочно</Label>
                  <Switch
                    checked={form.isUrgent}
                    onCheckedChange={(checked) => setForm({ ...form, isUrgent: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Опубликовать сразу</Label>
                  <Switch
                    checked={form.isPublished}
                    onCheckedChange={(checked) => setForm({ ...form, isPublished: checked })}
                  />
                </div>
              </div>

              <Button
                className="w-full mt-4"
                onClick={selectedNews ? handleUpdate : handleCreate}
              >
                {selectedNews ? 'Сохранить' : 'Создать'}
              </Button>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить новость?</DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите удалить "{selectedNews?.title}"?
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

export default AdminNews;
