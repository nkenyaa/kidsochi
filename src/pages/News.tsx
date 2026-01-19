import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { GlassCard } from '@/components/ui/glass-card';
import { mockNews } from '@/data/mock';
import { useTranslation } from '@/i18n';

const News = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="font-display text-4xl font-bold text-foreground mb-4">{t('news.title')}</h1>
          <p className="text-muted-foreground mb-12">{t('news.subtitle')}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockNews.map((article) => (
              <GlassCard key={article.id} hover className="p-0 overflow-hidden">
                <div className="h-48 bg-secondary" />
                <div className="p-6">
                  <span className="text-xs text-muted-foreground">{article.publishedAt.toLocaleDateString('ru-RU')}</span>
                  <h3 className="font-display font-semibold text-lg mt-2 mb-2">{article.title}</h3>
                  <p className="text-sm text-muted-foreground">{article.excerpt}</p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
export default News;
