import * as React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Image as ImageIcon, Lock, Globe, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ExtendedAlbum } from '@/data/album-store';
import { Badge } from '@/components/ui/badge';

interface PrivateAlbumCardProps {
  album: ExtendedAlbum;
  onClick?: () => void;
  showVisibility?: boolean;
  showApprovalStatus?: boolean;
  className?: string;
}

export const PrivateAlbumCard: React.FC<PrivateAlbumCardProps> = ({
  album,
  onClick,
  showVisibility = false,
  showApprovalStatus = false,
  className,
}) => {
  const approvedPhotosCount = album.photos.filter(
    (p) => p.moderationStatus === 'approved'
  ).length;

  const VisibilityIcon =
    album.visibility === 'public'
      ? Globe
      : album.visibility === 'internal'
      ? Users
      : Lock;

  const visibilityLabel =
    album.visibility === 'public'
      ? 'Публичный'
      : album.visibility === 'internal'
      ? 'Внутренний'
      : 'Для группы';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={onClick}
      className={cn('group cursor-pointer', className)}
    >
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary">
        {/* Cover image */}
        <img
          src={album.coverImage}
          alt={album.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          {showVisibility && (
            <Badge
              variant="secondary"
              className={cn(
                'flex items-center gap-1 text-xs backdrop-blur-sm',
                album.visibility === 'public' && 'bg-green-500/80 text-white border-0',
                album.visibility === 'internal' && 'bg-blue-500/80 text-white border-0',
                album.visibility === 'targeted' && 'bg-purple-500/80 text-white border-0'
              )}
            >
              <VisibilityIcon className="w-3 h-3" />
              {visibilityLabel}
            </Badge>
          )}

          {showApprovalStatus && !album.isApproved && (
            <Badge variant="secondary" className="bg-amber-500/80 text-white border-0 text-xs">
              На модерации
            </Badge>
          )}
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-sm font-semibold text-white truncate mb-2">
            {album.title}
          </h3>

          <div className="flex items-center justify-between text-xs text-white/80">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {album.eventDate.toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'short',
              })}
            </div>

            <div className="flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5" />
              {approvedPhotosCount} фото
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Album grid component
interface PrivateAlbumGridProps {
  albums: ExtendedAlbum[];
  onAlbumClick?: (album: ExtendedAlbum) => void;
  showVisibility?: boolean;
  showApprovalStatus?: boolean;
  className?: string;
}

export const PrivateAlbumGrid: React.FC<PrivateAlbumGridProps> = ({
  albums,
  onAlbumClick,
  showVisibility = false,
  showApprovalStatus = false,
  className,
}) => {
  return (
    <div
      className={cn(
        'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4',
        className
      )}
    >
      {albums.map((album, index) => (
        <motion.div
          key={album.id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.05 }}
        >
          <PrivateAlbumCard
            album={album}
            onClick={() => onAlbumClick?.(album)}
            showVisibility={showVisibility}
            showApprovalStatus={showApprovalStatus}
          />
        </motion.div>
      ))}
    </div>
  );
};
