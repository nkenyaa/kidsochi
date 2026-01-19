import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { mockPrograms } from '@/data/mock';
import { useTranslation } from '@/i18n';
import { Link } from 'react-router-dom';
import type { AccentColor } from '@/types';

const colorVariantMap: Record<AccentColor, 'cyan' | 'yellow' | 'green' | 'pink' | 'purple'> = {
  cyan: 'cyan', yellow: 'yellow', green: 'green', pink: 'pink', purple: 'purple',
};

const Programs = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="font-display text-4xl font-bold text-foreground mb-4">{t('programs.title')}</h1>
          <p className="text-muted-foreground mb-12">{t('programs.subtitle')}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockPrograms.map((program) => (
              <GlassCard key={program.id} hover className="p-0 overflow-hidden">
                <div className="h-48 bg-secondary" />
                <div className="p-6">
                  <Chip variant={colorVariantMap[program.color]} size="sm" className="mb-3">
                    {program.ageRange.min}-{program.ageRange.max} лет
                  </Chip>
                  <h3 className="font-display font-semibold text-lg mb-2">{program.title}</h3>
                  <p className="text-sm text-muted-foreground">{program.shortDescription}</p>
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
export default Programs;
