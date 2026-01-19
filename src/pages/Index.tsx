import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Star, MapPin } from 'lucide-react';
import { GlassHeader } from '@/components/ui/glass-header';
import { Chip } from '@/components/ui/chip';
import { Footer } from '@/components/ui/footer';
import { AssistantBubble } from '@/components/ui/assistant-bubble';
import { LazySection } from '@/components/ui/lazy-section';
import { useTranslation } from '@/i18n';
import decorativeShapesSmall from '@/assets/decorative-shapes-small.webp';

const heroImage = '/hero-kids.jpg';

// Lazy load below-fold sections to improve TTI
const KeyDirectionsSection = lazy(() => import('@/components/home/HomeSections').then(m => ({ default: m.KeyDirectionsSection })));
const FeaturesSection = lazy(() => import('@/components/home/HomeSections').then(m => ({ default: m.FeaturesSection })));
const AdvantagesSection = lazy(() => import('@/components/home/HomeSections').then(m => ({ default: m.AdvantagesSection })));
const ProgramsSection = lazy(() => import('@/components/home/HomeSections').then(m => ({ default: m.ProgramsSection })));
const NewsSection = lazy(() => import('@/components/home/HomeSections').then(m => ({ default: m.NewsSection })));
const TestimonialsSection = lazy(() => import('@/components/home/HomeSections').then(m => ({ default: m.TestimonialsSection })));
const CTASection = lazy(() => import('@/components/home/HomeSections').then(m => ({ default: m.CTASection })));

const Index = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <GlassHeader />

      <main>
      {/* Hero Section - Critical, not lazy loaded */}
      <section className="relative pt-24 md:pt-32 pb-16 md:pb-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.img src={decorativeShapesSmall} alt="" loading="lazy" decoding="async" className="absolute -top-20 -right-20 w-96 h-96 opacity-30 animate-float"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 0.3, scale: 1 }} transition={{ duration: 1 }} />
          <motion.img src={decorativeShapesSmall} alt="" loading="lazy" decoding="async" className="absolute -bottom-20 -left-20 w-72 h-72 opacity-20 animate-float-delayed rotate-180"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 0.2, scale: 1 }} transition={{ duration: 1, delay: 0.3 }} />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="text-center lg:text-left">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="inline-flex mb-6">
                <Chip variant="cyan" size="lg" className="gap-2"><Sparkles className="w-4 h-4" />Набор на 2026 год открыт</Chip>
              </motion.div>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance leading-tight">{t('home.hero.title')}</h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">{t('home.hero.subtitle')}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/apply" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold bg-gradient-to-r from-accent-cyan to-accent-pink text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  {t('home.hero.cta')}<ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/apply?type=tour" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold glass hover:bg-secondary/80 transition-all duration-300">
                  <MapPin className="w-5 h-5" />{t('home.hero.tour')}
                </Link>
              </div>
              <div className="flex gap-8 mt-12 justify-center lg:justify-start">
                {[{ value: '500+', label: 'Учеников' }, { value: '15', label: 'Программ' }, { value: '12', label: 'Лет опыта' }].map((stat, index) => (
                  <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + index * 0.1 }} className="text-center">
                    <div className="text-2xl md:text-3xl font-display font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <picture>
                  <source 
                    type="image/webp"
                    srcSet="/hero-kids-640.webp 640w, /hero-kids-1024.webp 1024w, /hero-kids.webp 1920w"
                    sizes="(max-width: 640px) 640px, (max-width: 1024px) 1024px, 1920px"
                  />
                  <img 
                    src={heroImage} 
                    alt="Дети на занятиях в Kids Academy" 
                    className="w-full h-auto object-cover" 
                    width={1920} 
                    height={1080} 
                    fetchPriority="high"
                    decoding="async"
                  />
                </picture>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="absolute -bottom-6 -left-6 glass-strong p-4 rounded-2xl shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-accent-green/20 flex items-center justify-center"><Star className="w-6 h-6 text-accent-green" fill="currentColor" /></div>
                  <div><div className="font-display font-bold text-foreground">4.9 / 5.0</div><div className="text-xs text-muted-foreground">На основе 200+ отзывов</div></div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Lazy loaded sections with intersection observer */}
      <LazySection>
        <Suspense fallback={null}>
          <KeyDirectionsSection />
        </Suspense>
      </LazySection>
      
      <LazySection>
        <Suspense fallback={null}>
          <FeaturesSection />
        </Suspense>
      </LazySection>
      
      <LazySection>
        <Suspense fallback={null}>
          <AdvantagesSection />
        </Suspense>
      </LazySection>
      
      <LazySection>
        <Suspense fallback={null}>
          <ProgramsSection />
        </Suspense>
      </LazySection>
      
      <LazySection>
        <Suspense fallback={null}>
          <NewsSection />
        </Suspense>
      </LazySection>
      
      <LazySection>
        <Suspense fallback={null}>
          <TestimonialsSection />
        </Suspense>
      </LazySection>
      
      <LazySection>
        <Suspense fallback={null}>
          <CTASection />
        </Suspense>
      </LazySection>
      </main>

      <Footer />
      <AssistantBubble />
    </div>
  );
};

export default Index;
