import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Sparkles, 
  Heart, 
  Shield, 
  ArrowRight,
  Star,
  ChevronRight,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassHeader } from '@/components/ui/glass-header';
import { Chip } from '@/components/ui/chip';
import { Footer } from '@/components/ui/footer';
import { AssistantBubble } from '@/components/ui/assistant-bubble';
import { useTranslation } from '@/i18n';
import { mockPrograms, mockNews, features, testimonials } from '@/data/mock';
import type { AccentColor } from '@/types';
import heroImage from '@/assets/hero-kids.jpg';
import decorativeShapes from '@/assets/decorative-shapes.png';

const iconMap = {
  Users,
  Sparkles,
  Heart,
  Shield,
};

const colorVariantMap: Record<AccentColor, 'cyan' | 'yellow' | 'green' | 'pink' | 'purple'> = {
  cyan: 'cyan',
  yellow: 'yellow',
  green: 'green',
  pink: 'pink',
  purple: 'purple',
};

const Index = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <GlassHeader />

      {/* Hero Section */}
      <section className="relative pt-24 md:pt-32 pb-16 md:pb-24 overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.img
            src={decorativeShapes}
            alt=""
            className="absolute -top-20 -right-20 w-96 h-96 opacity-30 animate-float"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.3, scale: 1 }}
            transition={{ duration: 1 }}
          />
          <motion.img
            src={decorativeShapes}
            alt=""
            className="absolute -bottom-20 -left-20 w-72 h-72 opacity-20 animate-float-delayed rotate-180"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.2, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex mb-6"
              >
                <Chip variant="cyan" size="lg" className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Набор на 2026 год открыт
                </Chip>
              </motion.div>

              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance leading-tight">
                {t('home.hero.title')}
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
                {t('home.hero.subtitle')}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  to="/apply"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold bg-gradient-to-r from-accent-cyan to-accent-pink text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  {t('home.hero.cta')}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/programs"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold glass hover:bg-secondary/80 transition-all duration-300"
                >
                  {t('home.hero.learnMore')}
                </Link>
              </div>

              {/* Stats */}
              <div className="flex gap-8 mt-12 justify-center lg:justify-start">
                {[
                  { value: '500+', label: 'Учеников' },
                  { value: '15', label: 'Программ' },
                  { value: '10', label: 'Лет опыта' },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="text-center"
                  >
                    <div className="text-2xl md:text-3xl font-display font-bold text-foreground">
                      {stat.value}
                    </div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Hero Image */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src={heroImage}
                  alt="Дети на занятиях в Kids Academy"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              {/* Floating Cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="absolute -bottom-6 -left-6 glass-strong p-4 rounded-2xl shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-accent-green/20 flex items-center justify-center">
                    <Star className="w-6 h-6 text-accent-green" fill="currentColor" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-foreground">4.9 / 5.0</div>
                    <div className="text-xs text-muted-foreground">На основе 200+ отзывов</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('home.features.title')}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('home.features.subtitle')}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = iconMap[feature.icon as keyof typeof iconMap];
              return (
                <GlassCard
                  key={feature.title}
                  hover
                  glow={feature.color === 'cyan' ? 'cyan' : feature.color === 'pink' ? 'pink' : 'none'}
                  className="text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, type: 'spring' }}
                    className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-accent-${feature.color}/15`}
                  >
                    <Icon className={`w-7 h-7 text-accent-${feature.color}`} />
                  </motion.div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row items-center justify-between mb-12"
          >
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                {t('home.programs.title')}
              </h2>
              <p className="text-lg text-muted-foreground">
                {t('home.programs.subtitle')}
              </p>
            </div>
            <Link
              to="/programs"
              className="mt-4 md:mt-0 inline-flex items-center gap-2 text-accent-cyan hover:gap-3 transition-all font-medium"
            >
              {t('home.programs.viewAll')}
              <ChevronRight className="w-5 h-5" />
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockPrograms.slice(0, 3).map((program, index) => (
              <GlassCard
                key={program.id}
                hover
                className="overflow-hidden p-0"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={program.image}
                    alt={program.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <Chip variant={colorVariantMap[program.color]} size="sm">
                      {program.ageRange.min}-{program.ageRange.max} лет
                    </Chip>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                    {program.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {program.shortDescription}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {program.duration}
                    </span>
                    <Link
                      to={`/programs/${program.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-accent-cyan hover:gap-2 transition-all"
                    >
                      {t('programs.details')}
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* News Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row items-center justify-between mb-12"
          >
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                {t('home.news.title')}
              </h2>
              <p className="text-lg text-muted-foreground">
                {t('home.news.subtitle')}
              </p>
            </div>
            <Link
              to="/news"
              className="mt-4 md:mt-0 inline-flex items-center gap-2 text-accent-cyan hover:gap-3 transition-all font-medium"
            >
              {t('home.news.viewAll')}
              <ChevronRight className="w-5 h-5" />
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {mockNews.map((article, index) => (
              <GlassCard key={article.id} hover className="overflow-hidden p-0">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={article.coverImage}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Chip variant="muted" size="sm">
                      {t(`news.categories.${article.category}`)}
                    </Chip>
                    <span className="text-xs text-muted-foreground">
                      {article.publishedAt.toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-foreground mb-2 line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {article.excerpt}
                  </p>
                  <Link
                    to={`/news/${article.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-accent-cyan hover:gap-2 transition-all"
                  >
                    {t('news.readMore')}
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('home.testimonials.title')}
            </h2>
            <p className="text-lg text-muted-foreground">
              {t('home.testimonials.subtitle')}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <GlassCard key={testimonial.id}>
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 text-accent-yellow"
                      fill="currentColor"
                    />
                  ))}
                </div>
                <p className="text-foreground mb-6 italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-secondary overflow-hidden">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-accent-cyan via-accent-pink to-accent-yellow opacity-90" />
            <div className="absolute inset-0 bg-[url('/placeholder.svg')] opacity-10" />
            
            <div className="relative px-8 py-16 md:py-24 text-center">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                {t('home.cta.title')}
              </h2>
              <p className="text-lg text-white/90 max-w-xl mx-auto mb-8">
                {t('home.cta.subtitle')}
              </p>
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold bg-white text-foreground shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                {t('home.cta.button')}
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <AssistantBubble />
    </div>
  );
};

export default Index;
