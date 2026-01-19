import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Calendar, Image as ImageIcon, Lock, Filter, X } from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbox } from '@/components/ui/album-grid';
import { EmptyState } from '@/components/ui/empty-states';
import {
  PrivateAlbumGrid,
  ConsentAwarePhotoGrid,
  ConsentNotice,
} from '@/components/albums';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import {
  albumStore,
  consentStore,
  mockGroups,
  type ExtendedAlbum,
  type ExtendedPhoto,
} from '@/data/album-store';
import type { Photo } from '@/types';

const DashboardAlbums = () => {
  const { user, selectedChild } = useAuth();
  const [selectedAlbum, setSelectedAlbum] = useState<ExtendedAlbum | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  // Get user's group IDs (from selected child or mock)
  const userGroupIds = selectedChild?.groupId
    ? [selectedChild.groupId]
    : ['group-1']; // Default mock group

  // Get albums visible to user
  const allAlbums = albumStore.getAlbumsForUser(
    (user?.role as 'parent' | 'student') || 'parent',
    userGroupIds
  );

  // Filter by selected group
  const albums =
    selectedGroup === 'all'
      ? allAlbums
      : allAlbums.filter(
          (a) =>
            a.targetGroupIds?.includes(selectedGroup) || a.groupId === selectedGroup
        );

  // Check if user has consent issues
  const studentId = selectedChild?.id || 'student-1';
  const studentConsent = consentStore.getStudentConsent(studentId);
  const hasConsentIssue =
    studentConsent &&
    (!studentConsent.consents.photo_internal || !studentConsent.consents.photo_public);

  const handlePhotoClick = (photo: ExtendedPhoto, index: number) => {
    setCurrentPhotoIndex(index);
    setLightboxOpen(true);
  };

  // Convert ExtendedPhoto to Photo for Lightbox
  const lightboxPhotos: Photo[] = (selectedAlbum?.photos || [])
    .filter((p) => p.moderationStatus === 'approved')
    .map((p) => ({
      id: p.id,
      url: p.url,
      thumbnailUrl: p.thumbnailUrl,
      caption: p.caption,
      order: p.order,
    }));

  if (selectedAlbum) {
    return (
      <div className="min-h-screen bg-background pb-24">
        {/* Header */}
        <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedAlbum(null)}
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
                {selectedAlbum.eventDate.toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-4 space-y-4">
          {/* Album info */}
          {selectedAlbum.description && (
            <GlassCard className="p-4">
              <p className="text-sm text-muted-foreground">
                {selectedAlbum.description}
              </p>
            </GlassCard>
          )}

          {/* Consent notice if applicable */}
          {hasConsentIssue && <ConsentNotice type="missing" />}

          {/* Photos count */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ImageIcon className="w-4 h-4" />
            {selectedAlbum.photos.filter((p) => p.moderationStatus === 'approved').length}{' '}
            фото
            {selectedAlbum.visibility !== 'public' && (
              <Badge variant="secondary" className="ml-auto text-xs">
                <Lock className="w-3 h-3 mr-1" />
                Приватный
              </Badge>
            )}
          </div>

          {/* Photo grid with consent awareness */}
          <ConsentAwarePhotoGrid
            photos={selectedAlbum.photos.filter((p) => p.moderationStatus === 'approved')}
            visibility={selectedAlbum.visibility}
            viewerStudentIds={[studentId]}
            onPhotoClick={handlePhotoClick}
          />
        </main>

        {/* Lightbox */}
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

        <GlassBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold">Фотоальбомы</h1>
            <p className="text-sm text-muted-foreground">
              {selectedChild?.firstName
                ? `Альбомы ${selectedChild.firstName}`
                : 'Альбомы вашего ребёнка'}
            </p>
          </div>

          {/* Group filter */}
          <Select value={selectedGroup} onValueChange={setSelectedGroup}>
            <SelectTrigger className="w-[160px] glass">
              <Filter className="w-4 h-4 mr-2" />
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
      </header>

      {/* Content */}
      <main className="p-4 space-y-4">
        {/* Consent notice */}
        {hasConsentIssue && <ConsentNotice type="partial" />}

        {/* Albums grid */}
        {albums.length > 0 ? (
          <PrivateAlbumGrid
            albums={albums}
            onAlbumClick={setSelectedAlbum}
            showVisibility
          />
        ) : (
          <EmptyState
            icon={ImageIcon}
            title="Нет доступных альбомов"
            description="Альбомы с фотографиями вашего ребёнка появятся здесь"
          />
        )}
      </main>

      <GlassBottomNav />
    </div>
  );
};

export default DashboardAlbums;
