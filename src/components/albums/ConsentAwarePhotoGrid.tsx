import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { EyeOff, Lock, AlertTriangle } from 'lucide-react';
import type { ExtendedPhoto, AlbumVisibility } from '@/data/album-store';
import { consentStore } from '@/data/album-store';
import { GlassCard } from '@/components/ui/glass-card';

interface ConsentAwarePhotoGridProps {
  photos: ExtendedPhoto[];
  visibility: AlbumVisibility;
  viewerStudentIds?: string[];
  className?: string;
  onPhotoClick?: (photo: ExtendedPhoto, index: number) => void;
  showModerationStatus?: boolean;
}

export const ConsentAwarePhotoGrid: React.FC<ConsentAwarePhotoGridProps> = ({
  photos,
  visibility,
  viewerStudentIds = [],
  className,
  onPhotoClick,
  showModerationStatus = false,
}) => {
  const visiblePhotos = photos.filter((photo) => {
    // Always filter out hidden photos unless admin viewing
    if (photo.moderationStatus === 'hidden' && !showModerationStatus) {
      return false;
    }
    return true;
  });

  if (visiblePhotos.length === 0) {
    return (
      <GlassCard className="text-center py-12">
        <EyeOff className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Нет доступных фотографий</p>
        <p className="text-sm text-muted-foreground mt-2">
          Фотографии скрыты из-за отсутствия согласий
        </p>
      </GlassCard>
    );
  }

  return (
    <div className={cn('grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3', className)}>
      {visiblePhotos.map((photo, index) => {
        const consentCheck = consentStore.canShowPhoto(photo, visibility, viewerStudentIds);

        // If can't show at all, render placeholder
        if (!consentCheck.canShow) {
          return (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              className="relative aspect-square rounded-xl overflow-hidden bg-secondary/50 flex flex-col items-center justify-center p-4"
            >
              <Lock className="w-8 h-8 text-muted-foreground mb-2" />
              <p className="text-xs text-muted-foreground text-center">
                Фото скрыто
              </p>
              <p className="text-xs text-muted-foreground/70 text-center mt-1">
                Согласие не получено
              </p>
            </motion.div>
          );
        }

        return (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.03 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => !consentCheck.needsBlur && onPhotoClick?.(photo, index)}
            className={cn(
              'relative aspect-square rounded-xl overflow-hidden bg-secondary group',
              !consentCheck.needsBlur && 'cursor-pointer'
            )}
          >
            <img
              src={photo.thumbnailUrl || photo.url}
              alt={photo.caption || `Фото ${index + 1}`}
              loading="lazy"
              decoding="async"
              className={cn(
                'w-full h-full object-cover transition-all duration-300',
                consentCheck.needsBlur && 'blur-lg scale-110',
                !consentCheck.needsBlur && 'group-hover:scale-105'
              )}
            />

            {/* Blur overlay with notice */}
            {consentCheck.needsBlur && (
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-3 backdrop-blur-sm">
                <AlertTriangle className="w-6 h-6 text-amber-400 mb-2" />
                <p className="text-xs text-white text-center font-medium">
                  Частично скрыто
                </p>
                <p className="text-xs text-white/70 text-center mt-1">
                  Не все согласия получены
                </p>
              </div>
            )}

            {/* Moderation status badge */}
            {showModerationStatus && (
              <div
                className={cn(
                  'absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium',
                  photo.moderationStatus === 'approved' && 'bg-green-500/90 text-white',
                  photo.moderationStatus === 'pending' && 'bg-amber-500/90 text-white',
                  photo.moderationStatus === 'hidden' && 'bg-destructive/90 text-white'
                )}
              >
                {photo.moderationStatus === 'approved' && 'Одобрено'}
                {photo.moderationStatus === 'pending' && 'На модерации'}
                {photo.moderationStatus === 'hidden' && 'Скрыто'}
              </div>
            )}

            {/* Caption on hover */}
            {photo.caption && !consentCheck.needsBlur && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end">
                <p className="p-3 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity truncate w-full">
                  {photo.caption}
                </p>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};

// Consent notice component
interface ConsentNoticeProps {
  type: 'missing' | 'partial';
  studentNames?: string[];
  className?: string;
}

export const ConsentNotice: React.FC<ConsentNoticeProps> = ({
  type,
  studentNames = [],
  className,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'rounded-xl p-4 flex items-start gap-3',
        type === 'missing' ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-secondary/50',
        className
      )}
    >
      <AlertTriangle
        className={cn(
          'w-5 h-5 flex-shrink-0 mt-0.5',
          type === 'missing' ? 'text-amber-500' : 'text-muted-foreground'
        )}
      />
      <div>
        <p
          className={cn(
            'font-medium text-sm',
            type === 'missing' ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'
          )}
        >
          {type === 'missing'
            ? 'Согласие на публикацию не получено'
            : 'Некоторые фотографии скрыты'}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {type === 'missing'
            ? 'Для просмотра фотографий с участием вашего ребёнка необходимо согласие родителя на публикацию.'
            : 'Часть материалов недоступна из-за отсутствия согласий других участников.'}
        </p>
        {studentNames.length > 0 && (
          <p className="text-xs text-muted-foreground mt-2">
            Участники без согласия: {studentNames.join(', ')}
          </p>
        )}
      </div>
    </motion.div>
  );
};
