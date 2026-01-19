import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, Clock, Users, ChevronRight } from 'lucide-react';
import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { mockPrograms } from '@/data/mock';
import { useTranslation } from '@/i18n';
import type { AccentColor, Program } from '@/types';

const colorVariantMap: Record<AccentColor, 'cyan' | 'yellow' | 'green' | 'pink' | 'purple'> = {
  cyan: 'cyan', yellow: 'yellow', green: 'green', pink: 'pink', purple: 'purple',
};

const ageFilters = [
  { id: 'all', label: 'Все возрасты', min: 0, max: 99 },
  { id: '1-3', label: '1-3 года', min: 1, max: 3 },
  { id: '3-6', label: '3-6 лет', min: 3, max: 6 },
  { id: '6-10', label: '6-10 лет', min: 6, max: 10 },
  { id: '10+', label: '10+ лет', min: 10, max: 99 },
];

const ProgramCard = ({ program, index }: { program: Program; index: number }) => {
  const { t } = useTranslation();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      id={program.slug}
    >
      <GlassCard hover className="overflow-hidden p-0 h-full flex flex-col">
        <div className="relative h-48 overflow-hidden bg-secondary">
          <div className={`absolute inset-0 bg-gradient-to-br from-accent-${program.color}/30 to-transparent`} />
          <div className="absolute top-4 left-4">
            <Chip variant={colorVariantMap[program.color]} size="sm">
              {program.ageRange.min}-{program.ageRange.max} лет
            </Chip>
          </div>
          {program.price && (
            <div className="absolute bottom-4 right-4 glass-strong px-3 py-1 rounded-full text-sm font-semibold">
              от {program.price.toLocaleString('ru-RU')} ₽/мес
            </div>
          )}
        </div>
        <div className="p-6 flex-1 flex flex-col">
          <h3 className="font-display font-semibold text-xl text-foreground mb-2">{program.title}</h3>
          <p className="text-sm text-muted-foreground mb-4 flex-1">{program.shortDescription}</p>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1"><Clock className="w-4 h-4" />{program.duration}</div>
            <div className="flex items-center gap-1"><Users className="w-4 h-4" />до 8 чел.</div>
          </div>

          <div className="space-y-2 mb-6">
            {program.features.slice(0, 4).map((feature) => (
              <div key={feature} className="flex items-start gap-2 text-sm">
                <Check className={`w-4 h-4 mt-0.5 text-accent-${program.color} flex-shrink-0`} />
                <span className="text-muted-foreground">{feature}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-auto">
            <Link
              to={`/apply?program=${program.id}`}
              className={`flex-1 py-3 rounded-xl text-center font-medium bg-accent-${program.color}/15 text-accent-${program.color} hover:bg-accent-${program.color}/25 transition-colors`}
            >
              {t('programs.enroll')}
            </Link>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};

const Programs = () => {
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredPrograms = mockPrograms.filter((program) => {
    if (activeFilter === 'all') return true;
    const filter = ageFilters.find((f) => f.id === activeFilter);
    if (!filter) return true;
    return program.ageRange.min <= filter.max && program.ageRange.max >= filter.min;
  });

  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">{t('programs.title')}</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('programs.subtitle')}</p>
          </motion.div>

          {/* Age Filter */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex flex-wrap justify-center gap-2 mb-12">
            {ageFilters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeFilter === filter.id
                    ? 'bg-accent-cyan text-white'
                    : 'glass hover:bg-secondary/80'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </motion.div>

          {/* Programs Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((program, index) => (
              <ProgramCard key={program.id} program={program} index={index} />
            ))}
          </div>

          {/* CTA */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-16 text-center">
            <GlassCard className="inline-block px-8 py-6">
              <p className="text-foreground mb-4">Не знаете, какую программу выбрать?</p>
              <Link to="/apply?type=tour" className="inline-flex items-center gap-2 text-accent-cyan font-medium hover:gap-3 transition-all">
                Запишитесь на бесплатную консультацию<ChevronRight className="w-5 h-5" />
              </Link>
            </GlassCard>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Programs;
