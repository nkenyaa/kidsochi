import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Image as ImageIcon,
  Check,
  X,
  Eye,
  EyeOff,
  Filter,
  Calendar,
  User,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState } from '@/components/ui/empty-states';
import { PrivateAlbumGrid, ConsentAwarePhotoGrid } from '@/components/albums';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import {
  albumStore,
  consentStore,
  mockGroups,
  mockStudentsWithGroups,
  type ExtendedAlbum,
  type ExtendedPhoto,
  type StudentConsent,
} from '@/data/album-store';
import { cn } from '@/lib/utils';

type ActiveTab = 'pending' | 'photos' | 'consents';

const AdminAlbums = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<ActiveTab>('pending');
  const [selectedAlbum, setSelectedAlbum] = useState<ExtendedAlbum | null>(null);
  const [albumSheetOpen, setAlbumSheetOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'approve' | 'hide' | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<{
    album: ExtendedAlbum;
    photo: ExtendedPhoto;
  } | null>(null);

  // Get data
  const pendingAlbums = albumStore.getPendingAlbums();
  const pendingPhotos = albumStore.getPendingPhotos();
  const allAlbums = albumStore.getAllAlbums();
  const consents = consentStore.getAllConsents();
  const studentsWithMissingConsents = consentStore.getStudentsWithMissingConsents();

  // Album actions
  const handleApproveAlbum = (album: ExtendedAlbum) => {
    albumStore.approveAlbum(album.id);
    toast({
      title: 'Альбом одобрен',
      description: `«${album.title}» теперь доступен пользователям`,
    });
    setAlbumSheetOpen(false);
    setSelectedAlbum(null);
  };

  // Photo actions
  const handlePhotoAction = (
    albumId: string,
    photoId: string,
    action: 'approve' | 'hide'
  ) => {
    albumStore.updatePhotoStatus(
      albumId,
      photoId,
      action === 'approve' ? 'approved' : 'hidden'
    );
    toast({
      title: action === 'approve' ? 'Фото одобрено' : 'Фото скрыто',
      variant: action === 'approve' ? 'default' : 'destructive',
    });
    setConfirmDialogOpen(false);
    setSelectedPhoto(null);
  };

  // Consent toggle (mock)
  const handleConsentToggle = (
    studentId: string,
    type: keyof StudentConsent['consents'],
    value: boolean
  ) => {
    consentStore.updateConsent(studentId, { [type]: value });
    toast({
      title: 'Согласие обновлено',
      description: value ? 'Согласие получено' : 'Согласие отозвано',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-strong px-4 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold">Модерация альбомов</h1>
            <p className="text-sm text-muted-foreground">
              {pendingAlbums.length} альбомов · {pendingPhotos.length} фото на модерации
            </p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as ActiveTab)}
        className="w-full"
      >
        <div className="sticky top-[72px] z-30 bg-background/80 backdrop-blur-xl border-b border-border">
          <TabsList className="w-full justify-start px-4 h-12 bg-transparent rounded-none">
            <TabsTrigger value="pending" className="data-[state=active]:bg-secondary">
              Альбомы
              {pendingAlbums.length > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 min-w-5">
                  {pendingAlbums.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="photos" className="data-[state=active]:bg-secondary">
              Фото
              {pendingPhotos.length > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 min-w-5">
                  {pendingPhotos.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="consents" className="data-[state=active]:bg-secondary">
              Согласия
              {studentsWithMissingConsents.length > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 min-w-5 bg-amber-500/80 text-white border-0">
                  {studentsWithMissingConsents.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Pending Albums */}
        <TabsContent value="pending" className="p-4 space-y-4">
          {pendingAlbums.length > 0 ? (
            <div className="space-y-3">
              {pendingAlbums.map((album) => (
                <motion.div
                  key={album.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <GlassCard
                    className="p-4 cursor-pointer hover:bg-secondary/30 transition-colors"
                    onClick={() => {
                      setSelectedAlbum(album);
                      setAlbumSheetOpen(true);
                    }}
                  >
                    <div className="flex gap-4">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-secondary flex-shrink-0">
                        <img
                          src={album.coverImage}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-foreground truncate">
                            {album.title}
                          </h3>
                          <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {album.photos.length} фото
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {album.eventDate.toLocaleDateString('ru-RU')}
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5" />
                            {album.createdBy}
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Check}
              title="Всё проверено!"
              description="Нет альбомов, ожидающих модерации"
            />
          )}

          {/* All albums section */}
          <div className="pt-6">
            <h2 className="font-semibold text-foreground mb-4">Все альбомы</h2>
            <PrivateAlbumGrid
              albums={allAlbums}
              onAlbumClick={(album) => {
                setSelectedAlbum(album);
                setAlbumSheetOpen(true);
              }}
              showVisibility
              showApprovalStatus
            />
          </div>
        </TabsContent>

        {/* Pending Photos */}
        <TabsContent value="photos" className="p-4 space-y-4">
          {pendingPhotos.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {pendingPhotos.map(({ album, photo }) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative aspect-square rounded-xl overflow-hidden bg-secondary group"
                >
                  <img
                    src={photo.thumbnailUrl}
                    alt={photo.caption || ''}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />

                  {/* Overlay with actions */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
                    <p className="text-xs text-white text-center truncate w-full">
                      {album.title}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="bg-green-500 hover:bg-green-600 text-white"
                        onClick={() => handlePhotoAction(album.id, photo.id, 'approve')}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="bg-destructive hover:bg-destructive/90 text-white"
                        onClick={() => {
                          setSelectedPhoto({ album, photo });
                          setConfirmAction('hide');
                          setConfirmDialogOpen(true);
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Pending badge */}
                  <Badge className="absolute top-2 right-2 bg-amber-500 text-white border-0 text-xs">
                    На модерации
                  </Badge>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Check}
              title="Всё проверено!"
              description="Нет фото, ожидающих модерации"
            />
          )}
        </TabsContent>

        {/* Consents */}
        <TabsContent value="consents" className="p-4 space-y-4">
          {/* Missing consents warning */}
          {studentsWithMissingConsents.length > 0 && (
            <GlassCard className="p-4 border-amber-500/30 bg-amber-500/5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-600 dark:text-amber-400">
                    Не все согласия получены
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {studentsWithMissingConsents.length} из {consents.length} учеников
                    имеют неполные согласия
                  </p>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Consents by group */}
          {mockGroups.map((group) => {
            const groupConsents = consents.filter((c) => c.groupId === group.id);
            if (groupConsents.length === 0) return null;

            return (
              <div key={group.id}>
                <h3 className="font-semibold text-foreground mb-3">{group.name}</h3>
                <div className="space-y-2">
                  {groupConsents.map((consent) => (
                    <GlassCard key={consent.studentId} className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-medium text-foreground">
                          {consent.studentName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Обновлено:{' '}
                          {consent.updatedAt.toLocaleDateString('ru-RU')}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {/* Photo public */}
                        <button
                          onClick={() =>
                            handleConsentToggle(
                              consent.studentId,
                              'photo_public',
                              !consent.consents.photo_public
                            )
                          }
                          className={cn(
                            'flex flex-col items-center gap-1 p-3 rounded-xl transition-colors',
                            consent.consents.photo_public
                              ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                              : 'bg-secondary text-muted-foreground'
                          )}
                        >
                          {consent.consents.photo_public ? (
                            <Eye className="w-5 h-5" />
                          ) : (
                            <EyeOff className="w-5 h-5" />
                          )}
                          <span className="text-xs">Публичные</span>
                        </button>

                        {/* Photo internal */}
                        <button
                          onClick={() =>
                            handleConsentToggle(
                              consent.studentId,
                              'photo_internal',
                              !consent.consents.photo_internal
                            )
                          }
                          className={cn(
                            'flex flex-col items-center gap-1 p-3 rounded-xl transition-colors',
                            consent.consents.photo_internal
                              ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                              : 'bg-secondary text-muted-foreground'
                          )}
                        >
                          {consent.consents.photo_internal ? (
                            <Eye className="w-5 h-5" />
                          ) : (
                            <EyeOff className="w-5 h-5" />
                          )}
                          <span className="text-xs">Внутренние</span>
                        </button>

                        {/* Data processing */}
                        <button
                          onClick={() =>
                            handleConsentToggle(
                              consent.studentId,
                              'data_processing',
                              !consent.consents.data_processing
                            )
                          }
                          className={cn(
                            'flex flex-col items-center gap-1 p-3 rounded-xl transition-colors',
                            consent.consents.data_processing
                              ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                              : 'bg-secondary text-muted-foreground'
                          )}
                        >
                          {consent.consents.data_processing ? (
                            <Check className="w-5 h-5" />
                          ) : (
                            <X className="w-5 h-5" />
                          )}
                          <span className="text-xs">Обработка</span>
                        </button>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            );
          })}
        </TabsContent>
      </Tabs>

      {/* Album detail sheet */}
      <Sheet open={albumSheetOpen} onOpenChange={setAlbumSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedAlbum && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedAlbum.title}</SheetTitle>
              </SheetHeader>

              <div className="mt-6 space-y-4">
                {/* Album info */}
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="secondary"
                    className={cn(
                      selectedAlbum.visibility === 'public' && 'bg-green-500/80 text-white border-0',
                      selectedAlbum.visibility === 'internal' && 'bg-blue-500/80 text-white border-0',
                      selectedAlbum.visibility === 'targeted' && 'bg-purple-500/80 text-white border-0'
                    )}
                  >
                    {selectedAlbum.visibility === 'public' && 'Публичный'}
                    {selectedAlbum.visibility === 'internal' && 'Внутренний'}
                    {selectedAlbum.visibility === 'targeted' && 'Для группы'}
                  </Badge>

                  {!selectedAlbum.isApproved && (
                    <Badge className="bg-amber-500 text-white border-0">
                      На модерации
                    </Badge>
                  )}
                </div>

                {selectedAlbum.description && (
                  <p className="text-sm text-muted-foreground">
                    {selectedAlbum.description}
                  </p>
                )}

                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Дата: {selectedAlbum.eventDate.toLocaleDateString('ru-RU')}</p>
                  <p>Автор: {selectedAlbum.createdBy}</p>
                  <p>Фото: {selectedAlbum.photos.length}</p>
                </div>

                {/* Photos */}
                <ConsentAwarePhotoGrid
                  photos={selectedAlbum.photos}
                  visibility={selectedAlbum.visibility}
                  showModerationStatus
                />

                {/* Actions */}
                {!selectedAlbum.isApproved && (
                  <div className="pt-4 flex gap-3">
                    <Button
                      className="flex-1"
                      onClick={() => handleApproveAlbum(selectedAlbum)}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Одобрить
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setAlbumSheetOpen(false)}
                    >
                      Отложить
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Confirm hide dialog */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Скрыть фото?</DialogTitle>
            <DialogDescription>
              Фото будет скрыто от пользователей. Это действие можно отменить.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setConfirmDialogOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedPhoto) {
                  handlePhotoAction(
                    selectedPhoto.album.id,
                    selectedPhoto.photo.id,
                    'hide'
                  );
                }
              }}
            >
              Скрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAlbums;
