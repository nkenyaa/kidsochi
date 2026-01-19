import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Star, ChevronRight, MessageCircle } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { useTranslation } from '@/i18n';
import { mockPrograms, mockNews, features, testimonials, keyDirections, advantages } from '@/data/mock';
import type { AccentColor } from '@/types';
import { Users, Sparkles, Heart, Shield, GraduationCap, Baby, Languages, Palette, Sun } from 'lucide-react';

const iconMap = { Users, Sparkles, Heart, Shield, GraduationCap, Baby, Languages, Palette, Sun };

const colorVariantMap: Record<AccentColor, 'cyan' | 'yellow' | 'green' | 'pink' | 'purple'> = {
  cyan: 'cyan', yellow: 'yellow', green: 'green', pink: 'pink', purple: 'purple',
};

export const KeyDirectionsSection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 md:py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t('home.directions.title')}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('home.directions.subtitle')}</p>
        </motion.div>
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
          {keyDirections.map((dir, index) => {
            const Icon = iconMap[dir.icon as keyof typeof iconMap] || GraduationCap;
            return (
              <GlassCard key={dir.id} hover glow={dir.color === 'cyan' ? 'cyan' : dir.color === 'pink' ? 'pink' : 'none'} className="text-center p-5">
                <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: index * 0.05, type: 'spring' }}
                  className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-accent-${dir.color}/15`}>
                  <Icon className={`w-7 h-7 text-accent-${dir.color}`} />
                </motion.div>
                <h3 className="font-display font-semibold text-foreground mb-1">{dir.title}</h3>
                <p className="text-xs text-muted-foreground mb-2">{dir.ageRange}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{dir.description}</p>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const FeaturesSection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t('home.features.title')}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('home.features.subtitle')}</p>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = iconMap[feature.icon as keyof typeof iconMap];
            return (
              <GlassCard key={feature.title} hover glow={feature.color === 'cyan' ? 'cyan' : feature.color === 'pink' ? 'pink' : 'none'} className="text-center">
                <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: index * 0.1, type: 'spring' }}
                  className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-accent-${feature.color}/15`}>
                  <Icon className={`w-7 h-7 text-accent-${feature.color}`} />
                </motion.div>
                <h3 className="font-display font-semibold text-lg text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const AdvantagesSection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 md:py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t('home.advantages.title')}</h2>
          <p className="text-lg text-muted-foreground">{t('home.advantages.subtitle')}</p>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {advantages.map((adv, index) => (
            <motion.div key={adv.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }} className="text-center">
              <div className="text-3xl md:text-4xl font-display font-bold text-accent-cyan mb-1">{adv.value}</div>
              <div className="text-sm font-medium text-foreground">{adv.label}</div>
              <div className="text-xs text-muted-foreground">{adv.description}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const ProgramsSection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col md:flex-row items-center justify-between mb-12">
          <div><h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">{t('home.programs.title')}</h2><p className="text-lg text-muted-foreground">{t('home.programs.subtitle')}</p></div>
          <Link to="/programs" className="mt-4 md:mt-0 inline-flex items-center gap-2 text-accent-cyan hover:gap-3 transition-all font-medium">{t('home.programs.viewAll')}<ChevronRight className="w-5 h-5" /></Link>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockPrograms.slice(0, 6).map((program) => (
            <GlassCard key={program.id} hover className="overflow-hidden p-0">
              <div className="relative h-48 overflow-hidden bg-secondary">
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute top-4 left-4"><Chip variant={colorVariantMap[program.color]} size="sm">{program.ageRange.min}-{program.ageRange.max} лет</Chip></div>
              </div>
              <div className="p-6">
                <h3 className="font-display font-semibold text-lg text-foreground mb-2">{program.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{program.shortDescription}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{program.duration}</span>
                  <Link to={`/programs#${program.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-accent-cyan hover:gap-2 transition-all">{t('programs.details')}<ChevronRight className="w-4 h-4" /></Link>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export const NewsSection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 md:py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col md:flex-row items-center justify-between mb-12">
          <div><h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">{t('home.news.title')}</h2><p className="text-lg text-muted-foreground">{t('home.news.subtitle')}</p></div>
          <Link to="/news" className="mt-4 md:mt-0 inline-flex items-center gap-2 text-accent-cyan hover:gap-3 transition-all font-medium">{t('home.news.viewAll')}<ChevronRight className="w-5 h-5" /></Link>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {mockNews.slice(0, 3).map((article) => (
            <GlassCard key={article.id} hover className="overflow-hidden p-0">
              <div className="relative h-44 overflow-hidden bg-secondary">
                {article.isUrgent && <div className="absolute top-3 left-3"><Chip variant="pink" size="sm">Срочно</Chip></div>}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Chip variant="muted" size="sm">{t(`news.categories.${article.category}`)}</Chip>
                  <span className="text-xs text-muted-foreground">{article.publishedAt.toLocaleDateString('ru-RU')}</span>
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2 line-clamp-2">{article.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{article.excerpt}</p>
                <Link to={`/news/${article.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-accent-cyan hover:gap-2 transition-all">{t('news.readMore')}<ChevronRight className="w-4 h-4" /></Link>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export const TestimonialsSection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{t('home.testimonials.title')}</h2>
          <p className="text-lg text-muted-foreground">{t('home.testimonials.subtitle')}</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.slice(0, 3).map((testimonial) => (
            <GlassCard key={testimonial.id}>
              <div className="flex gap-1 mb-4">{Array.from({ length: testimonial.rating }).map((_, i) => <Star key={i} className="w-5 h-5 text-accent-yellow" fill="currentColor" />)}</div>
              <p className="text-foreground mb-6 italic">"{testimonial.content}"</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-secondary overflow-hidden flex items-center justify-center text-lg font-semibold text-muted-foreground">{testimonial.name[0]}</div>
                <div><div className="font-medium text-foreground">{testimonial.name}</div><div className="text-sm text-muted-foreground">{testimonial.role}</div></div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export const CTASection = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="relative rounded-3xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-accent-cyan via-accent-pink to-accent-yellow opacity-90" />
          <div className="relative px-8 py-16 md:py-24 text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">{t('home.cta.title')}</h2>
            <p className="text-lg text-white/90 max-w-xl mx-auto mb-8">{t('home.cta.subtitle')}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/apply" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold bg-white text-foreground shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">{t('home.cta.button')}<ChevronRight className="w-5 h-5" /></Link>
              <Link to="/contacts" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold bg-white/20 text-white backdrop-blur-sm hover:bg-white/30 transition-all"><MessageCircle className="w-5 h-5" />{t('home.cta.contact')}</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
