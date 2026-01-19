import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, Calendar, User, Share2 } from 'lucide-react';
import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { mockNews, newsCategories } from '@/data/mock';
import { useTranslation } from '@/i18n';

const NewsArticlePage = ({ article }: { article: typeof mockNews[0] }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const relatedNews = mockNews.filter((n) => n.id !== article.id && n.category === article.category).slice(0, 2);

  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <button onClick={() => navigate('/news')} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />{t('news.backToNews')}
          </button>

          <motion.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {article.isUrgent && <Chip variant="pink">{t('news.urgent')}</Chip>}
              {article.isPinned && <Chip variant="yellow">{t('news.pinned')}</Chip>}
              <Chip variant="muted">{t(`news.categories.${article.category}`)}</Chip>
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">{article.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
              <div className="flex items-center gap-2"><Calendar className="w-4 h-4" />{article.publishedAt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              <div className="flex items-center gap-2"><User className="w-4 h-4" />{article.author.name}</div>
              <div className="flex items-center gap-2"><Eye className="w-4 h-4" />{article.viewCount} {t('news.views')}</div>
              <button className="flex items-center gap-2 hover:text-accent-cyan transition-colors"><Share2 className="w-4 h-4" />{t('news.share')}</button>
            </div>

            <div className="aspect-video rounded-2xl bg-secondary mb-8 overflow-hidden" />

            <GlassCard className="prose prose-lg max-w-none">
              <div className="text-foreground whitespace-pre-line">{article.content}</div>
            </GlassCard>

            {article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-6">
                {article.tags.map((tag) => <Chip key={tag} variant="muted" size="sm">#{tag}</Chip>)}
              </div>
            )}
          </motion.article>

          {relatedNews.length > 0 && (
            <div className="mt-16">
              <h2 className="font-display text-2xl font-bold text-foreground mb-6">{t('news.relatedNews')}</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {relatedNews.map((news) => (
                  <Link key={news.id} to={`/news/${news.slug}`}>
                    <GlassCard hover className="p-0 overflow-hidden">
                      <div className="h-32 bg-secondary" />
                      <div className="p-4">
                        <Chip variant="muted" size="sm" className="mb-2">{t(`news.categories.${news.category}`)}</Chip>
                        <h3 className="font-display font-semibold text-foreground line-clamp-2">{news.title}</h3>
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

const NewsListPage = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredNews = mockNews.filter((article) => activeCategory === 'all' || article.category === activeCategory);
  const pinnedNews = filteredNews.filter((n) => n.isPinned);
  const regularNews = filteredNews.filter((n) => !n.isPinned);

  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">{t('news.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('news.subtitle')}</p>
          </motion.div>

          {/* Category Filter */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-wrap justify-center gap-2 mb-12">
            {newsCategories.map((cat) => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeCategory === cat.id ? 'bg-accent-cyan text-white' : 'glass hover:bg-secondary/80'}`}>
                {cat.label}
              </button>
            ))}
          </motion.div>

          {/* Pinned News */}
          {pinnedNews.length > 0 && (
            <div className="mb-8">
              {pinnedNews.map((article, index) => (
                <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                  <Link to={`/news/${article.slug}`}>
                    <GlassCard hover className="p-0 overflow-hidden md:flex">
                      <div className="md:w-1/3 h-48 md:h-auto bg-secondary relative">
                        {article.isUrgent && <div className="absolute top-3 left-3"><Chip variant="pink">{t('news.urgent')}</Chip></div>}
                      </div>
                      <div className="p-6 md:w-2/3">
                        <div className="flex items-center gap-2 mb-3">
                          <Chip variant="yellow" size="sm">{t('news.pinned')}</Chip>
                          <Chip variant="muted" size="sm">{t(`news.categories.${article.category}`)}</Chip>
                          <span className="text-xs text-muted-foreground">{article.publishedAt.toLocaleDateString('ru-RU')}</span>
                        </div>
                        <h2 className="font-display text-xl font-semibold text-foreground mb-2">{article.title}</h2>
                        <p className="text-muted-foreground line-clamp-2">{article.excerpt}</p>
                      </div>
                    </GlassCard>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* Regular News Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularNews.map((article, index) => (
              <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }}>
                <Link to={`/news/${article.slug}`}>
                  <GlassCard hover className="p-0 overflow-hidden h-full">
                    <div className="h-48 bg-secondary relative">
                      {article.isUrgent && <div className="absolute top-3 left-3"><Chip variant="pink">{t('news.urgent')}</Chip></div>}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <Chip variant="muted" size="sm">{t(`news.categories.${article.category}`)}</Chip>
                        <span className="text-xs text-muted-foreground">{article.publishedAt.toLocaleDateString('ru-RU')}</span>
                      </div>
                      <h3 className="font-display font-semibold text-lg text-foreground mb-2 line-clamp-2">{article.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{article.excerpt}</p>
                    </div>
                  </GlassCard>
                </Link>
              </motion.div>
            ))}
          </div>

          {filteredNews.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted-foreground">{t('empty.noNews')}</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

const News = () => {
  const { slug } = useParams();
  const article = slug ? mockNews.find((n) => n.slug === slug) : null;
  
  if (article) return <NewsArticlePage article={article} />;
  return <NewsListPage />;
};

export default News;
