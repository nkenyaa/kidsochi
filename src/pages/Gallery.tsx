import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Image as ImageIcon } from 'lucide-react';
import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { AlbumGrid, PhotoGrid, Lightbox } from '@/components/ui/album-grid';
import { GlassCard } from '@/components/ui/glass-card';
import { mockAlbums } from '@/data/mock';
import { useTranslation } from '@/i18n';
import type { Photo } from '@/types';

const AlbumView = ({ albumId }: { albumId: string }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const album = mockAlbums.find((a) => a.id === albumId);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  if (!album) {
    return (
      <div className="min-h-screen bg-background">
        <GlassHeader />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 text-center">
            <p className="text-muted-foreground">{t('empty.noData')}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handlePhotoClick = (photo: Photo, index: number) => {
    setCurrentPhotoIndex(index);
    setLightboxOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <button onClick={() => navigate('/gallery')} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />{t('gallery.backToGallery')}
          </button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{album.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Calendar className="w-4 h-4" />{album.eventDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              <div className="flex items-center gap-2"><ImageIcon className="w-4 h-4" />{album.photos.length} {t('gallery.photos')}</div>
            </div>
            {album.description && <p className="text-muted-foreground mt-4">{album.description}</p>}
          </motion.div>

          {album.photos.length > 0 ? (
            <PhotoGrid photos={album.photos} onPhotoClick={handlePhotoClick} />
          ) : (
            <GlassCard className="text-center py-16">
              <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{t('gallery.noPhotos')}</p>
            </GlassCard>
          )}
        </div>
      </main>

      <AnimatePresence>
        {lightboxOpen && (
          <Lightbox
            photos={album.photos}
            currentIndex={currentPhotoIndex}
            isOpen={lightboxOpen}
            onClose={() => setLightboxOpen(false)}
            onNavigate={setCurrentPhotoIndex}
          />
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

const GalleryList = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">{t('gallery.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('gallery.subtitle')}</p>
          </motion.div>

          {mockAlbums.length > 0 ? (
            <AlbumGrid albums={mockAlbums} onAlbumClick={(album) => navigate(`/gallery/${album.id}`)} />
          ) : (
            <GlassCard className="text-center py-16">
              <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{t('empty.noAlbums')}</p>
            </GlassCard>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Gallery = () => {
  const { albumId } = useParams();
  if (albumId) return <AlbumView albumId={albumId} />;
  return <GalleryList />;
};

export default Gallery;
