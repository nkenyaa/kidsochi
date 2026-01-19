import { GlassHeader } from '@/components/ui/glass-header';
import { GlassCard } from '@/components/ui/glass-card';
import { useTranslation } from '@/i18n';
import { useState } from 'react';

const Apply = () => {
  const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="font-display text-4xl font-bold text-foreground mb-4 text-center">{t('apply.title')}</h1>
          <p className="text-muted-foreground mb-12 text-center">{t('apply.subtitle')}</p>
          
          {submitted ? (
            <GlassCard className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-accent-green/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✓</span>
              </div>
              <p className="text-foreground font-medium">{t('apply.success')}</p>
            </GlassCard>
          ) : (
            <GlassCard>
              <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">{t('apply.parentName')}</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-accent-cyan" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t('apply.parentPhone')}</label>
                  <input type="tel" required className="w-full px-4 py-3 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-accent-cyan" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t('apply.childName')}</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-accent-cyan" />
                </div>
                <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-pink text-white font-semibold">
                  {t('apply.submit')}
                </button>
              </form>
            </GlassCard>
          )}
        </div>
      </main>
    </div>
  );
};
export default Apply;
