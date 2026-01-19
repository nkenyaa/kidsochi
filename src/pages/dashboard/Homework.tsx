import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { EmptyState } from '@/components/ui/empty-states';
import { useTranslation } from '@/i18n';
import { BookOpen } from 'lucide-react';

const Homework = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="glass-strong safe-top px-4 py-4">
        <h1 className="font-display text-xl font-bold">{t('nav.homework')}</h1>
      </header>
      <main className="p-4">
        <EmptyState icon={BookOpen} title={t('empty.noHomework')} />
      </main>
      <GlassBottomNav />
    </div>
  );
};
export default Homework;
