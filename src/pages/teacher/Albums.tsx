import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Plus, Calendar, Image as ImageIcon, Edit, Trash2, Eye } from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbox } from '@/components/ui/album-grid';
import { EmptyState } from '@/components/ui/empty-states';
import {
  PrivateAlbumGrid,
  ConsentAwarePhotoGrid,
  AlbumForm,
} from '@/components/albums';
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
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  albumStore,
  mockGroups,
  type ExtendedAlbum,
  type ExtendedPhoto,
} from '@/data/album-store';
import type { Photo } from '@/types';

type ViewMode = 'list' | 'create' | 'edit' | 'view';

const TeacherAlbums = () => {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedAlbum, setSelectedAlbum] = useState<ExtendedAlbum | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  // Get albums for teacher (mock: teacher can see their created albums and approved ones)
  const allAlbums = albumStore.getAlbumsForUser('teacher', mockGroups.map((g) => g.id));

  // Filter by group
  const albums =
    selectedGroup === 'all'
      ? allAlbums
      : allAlbums.filter(
          (a) =>
            a.targetGroupIds?.includes(selectedGroup) || a.groupId === selectedGroup
        );

  const handleCreateAlbum = (data: Partial<ExtendedAlbum>) => {
    albumStore.createAlbum(data as any);
    toast({
      title: 'Альбом создан',
      description: 'Альбом отправлен на модерацию',
    });
    setViewMode('list');
  };

  const handleEditAlbum = (data: Partial<ExtendedAlbum>) => {
    if (selectedAlbum) {
      albumStore.updateAlbum(selectedAlbum.id, data);
      toast({
        title: 'Альбом обновлён',
        description: 'Изменения сохранены',
      });
    }
    setViewMode('list');
    setSelectedAlbum(null);
  };

  const handleDeleteAlbum = () => {
    if (selectedAlbum) {
      albumStore.deleteAlbum(selectedAlbum.id);
      toast({
        title: 'Альбом удалён',
        variant: 'destructive',
      });
    }
    setDeleteDialogOpen(false);
    setSelectedAlbum(null);
    setViewMode('list');
  };

  const handlePhotoClick = (photo: ExtendedPhoto, index: number) => {
    setCurrentPhotoIndex(index);
    setLightboxOpen(true);
  };

  // Convert photos for lightbox
  const lightboxPhotos: Photo[] = (selectedAlbum?.photos || []).map((p) => ({
    id: p.id,
    url: p.url,
    thumbnailUrl: p.thumbnailUrl,
    caption: p.caption,
    order: p.order,
  }));

  // Create/Edit view
  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setViewMode('list');
                setSelectedAlbum(null);
              }}
              className="p-2 -ml-2 rounded-full hover:bg-secondary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg font-bold">
              {viewMode === 'create' ? 'Новый альбом' : 'Редактировать'}
            </h1>
          </div>
        </header>

        <main className="p-4">
          <AlbumForm
            album={selectedAlbum || undefined}
            onSave={viewMode === 'create' ? handleCreateAlbum : handleEditAlbum}
            onCancel={() => {
              setViewMode('list');
              setSelectedAlbum(null);
            }}
            isTeacher
          />
        </main>

        <GlassBottomNav variant="teacher" />
      </div>
    );
  }

  // Album view
  if (viewMode === 'view' && selectedAlbum) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setViewMode('list');
                setSelectedAlbum(null);
              }}
              className="p-2 -ml-2 rounded-full hover:bg-secondary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="font-display text-lg font-bold truncate">
                {selectedAlbum.title}
              </h1>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                {selectedAlbum.eventDate.toLocaleDateString('ru-RU')}
                {!selectedAlbum.isApproved && (
                  <Badge variant="secondary" className="bg-amber-500/80 text-white border-0 text-xs ml-2">
                    На модерации
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setViewMode('edit')}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="p-4 space-y-4">
          {selectedAlbum.description && (
            <GlassCard className="p-4">
              <p className="text-sm text-muted-foreground">
                {selectedAlbum.description}
              </p>
            </GlassCard>
          )}

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ImageIcon className="w-4 h-4" />
            {selectedAlbum.photos.length} фото
          </div>

          <ConsentAwarePhotoGrid
            photos={selectedAlbum.photos}
            visibility={selectedAlbum.visibility}
            onPhotoClick={handlePhotoClick}
            showModerationStatus
          />
        </main>

        <AnimatePresence>
          {lightboxOpen && (
            <Lightbox
              photos={lightboxPhotos}
              currentIndex={currentPhotoIndex}
              isOpen={lightboxOpen}
              onClose={() => setLightboxOpen(false)}
              onNavigate={setCurrentPhotoIndex}
            />
          )}
        </AnimatePresence>

        <GlassBottomNav variant="teacher" />
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold">Фотоальбомы</h1>
            <p className="text-sm text-muted-foreground">Управление альбомами</p>
          </div>

          <Button onClick={() => setViewMode('create')} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Создать
          </Button>
        </div>
      </header>

      <main className="p-4 space-y-4">
        {/* Filter */}
        <div className="flex gap-3">
          <Select value={selectedGroup} onValueChange={setSelectedGroup}>
            <SelectTrigger className="glass flex-1">
              <SelectValue placeholder="Все группы" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все группы</SelectItem>
              {mockGroups.map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Albums */}
        {albums.length > 0 ? (
          <PrivateAlbumGrid
            albums={albums}
            onAlbumClick={(album) => {
              setSelectedAlbum(album);
              setViewMode('view');
            }}
            showVisibility
            showApprovalStatus
          />
        ) : (
          <EmptyState
            icon={ImageIcon}
            title="Нет альбомов"
            description="Создайте первый альбом для своих групп"
            action={
              <Button onClick={() => setViewMode('create')}>
                <Plus className="w-4 h-4 mr-2" />
                Создать альбом
              </Button>
            }
          />
        )}
      </main>

      {/* Delete dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить альбом?</DialogTitle>
            <DialogDescription>
              Альбом «{selectedAlbum?.title}» будет удалён без возможности
              восстановления.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Отмена
            </Button>
            <Button variant="destructive" onClick={handleDeleteAlbum}>
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <GlassBottomNav variant="teacher" />
    </div>
  );
};

export default TeacherAlbums;
