import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { useTranslation } from '@/i18n';
import { mockCalendarEvents } from '@/data/mock';

const Schedule = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="glass-strong safe-top px-4 py-4">
        <h1 className="font-display text-xl font-bold">{t('nav.schedule')}</h1>
      </header>
      <main className="p-4 space-y-4">
        {mockCalendarEvents.map((event) => (
          <GlassCard key={event.id}>
            <p className="font-semibold">{event.title}</p>
            <p className="text-sm text-muted-foreground">{event.location}</p>
          </GlassCard>
        ))}
      </main>
      <GlassBottomNav />
    </div>
  );
};
export default Schedule;
