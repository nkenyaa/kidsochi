import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { AlbumGrid } from '@/components/ui/album-grid';
import { mockAlbums } from '@/data/mock';
import { useTranslation } from '@/i18n';

const Gallery = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="font-display text-4xl font-bold text-foreground mb-4">{t('gallery.title')}</h1>
          <p className="text-muted-foreground mb-12">{t('gallery.subtitle')}</p>
          <AlbumGrid albums={mockAlbums} />
        </div>
      </main>
      <Footer />
    </div>
  );
};
export default Gallery;
