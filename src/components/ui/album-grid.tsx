import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Album, Photo } from '@/types';

interface AlbumGridProps {
  albums: Album[];
  className?: string;
  onAlbumClick?: (album: Album) => void;
}

const AlbumGrid: React.FC<AlbumGridProps> = ({ albums, className, onAlbumClick }) => {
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
          whileHover={{ y: -4 }}
          onClick={() => onAlbumClick?.(album)}
          className="group cursor-pointer"
        >
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary">
            <img
              src={album.coverImage}
              alt={album.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-sm font-semibold text-white truncate">
                {album.title}
              </h3>
              <p className="text-xs text-white/70 mt-1">
                {album.photos.length} фото
              </p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

interface PhotoGridProps {
  photos: Photo[];
  className?: string;
  onPhotoClick?: (photo: Photo, index: number) => void;
}

const PhotoGrid: React.FC<PhotoGridProps> = ({ photos, className, onPhotoClick }) => {
  return (
    <div
      className={cn(
        'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2',
        className
      )}
    >
      {photos.map((photo, index) => (
        <motion.div
          key={photo.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.03 }}
          whileHover={{ scale: 1.02 }}
          onClick={() => onPhotoClick?.(photo, index)}
          className="relative aspect-square rounded-xl overflow-hidden bg-secondary cursor-pointer group"
        >
          <img
            src={photo.thumbnailUrl || photo.url}
            alt={photo.caption || `Photo ${index + 1}`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {photo.caption && (
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end">
              <p className="p-3 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity truncate">
                {photo.caption}
              </p>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

interface LightboxProps {
  photos: Photo[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

const Lightbox: React.FC<LightboxProps> = ({
  photos,
  currentIndex,
  isOpen,
  onClose,
  onNavigate,
}) => {
  if (!isOpen) return null;

  const photo = photos[currentIndex];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-10"
      >
        <X className="w-6 h-6 text-white" />
      </button>

      <div
        className="relative max-w-5xl max-h-[90vh] mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={photo.url}
          alt={photo.caption || `Photo ${currentIndex + 1}`}
          loading="lazy"
          decoding="async"
          className="max-w-full max-h-[90vh] object-contain rounded-lg"
        />
        {photo.caption && (
          <p className="absolute bottom-4 left-4 right-4 text-center text-white text-sm">
            {photo.caption}
          </p>
        )}
      </div>

      {/* Navigation */}
      {photos.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(currentIndex === 0 ? photos.length - 1 : currentIndex - 1);
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(currentIndex === photos.length - 1 ? 0 : currentIndex + 1);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Counter */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/10 text-white text-sm">
        {currentIndex + 1} / {photos.length}
      </div>
    </motion.div>
  );
};

export { AlbumGrid, PhotoGrid, Lightbox };
