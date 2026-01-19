import { GlassCard } from '@/components/ui/glass-card';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { useTranslation } from '@/i18n';
import { mockCurrentUser, mockCalendarEvents } from '@/data/mock';
import { Calendar, BookOpen, MessageCircle } from 'lucide-react';

const Dashboard = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="glass-strong safe-top px-4 py-4">
        <h1 className="font-display text-xl font-bold">{t('dashboard.greeting')}, {mockCurrentUser.firstName}!</h1>
        <p className="text-sm text-muted-foreground">{t('dashboard.today')}</p>
      </header>
      <main className="p-4 space-y-4">
        <GlassCard>
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="w-5 h-5 text-accent-cyan" />
            <h2 className="font-semibold">{t('dashboard.schedule.title')}</h2>
          </div>
          {mockCalendarEvents.slice(0, 2).map((event) => (
            <div key={event.id} className="py-3 border-b border-border last:border-0">
              <p className="font-medium">{event.title}</p>
              <p className="text-sm text-muted-foreground">{event.location}</p>
            </div>
          ))}
        </GlassCard>
        <GlassCard>
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-accent-pink" />
            <h2 className="font-semibold">{t('dashboard.homework.title')}</h2>
          </div>
          <p className="text-sm text-muted-foreground mt-2">{t('empty.noHomework')}</p>
        </GlassCard>
      </main>
      <GlassBottomNav />
    </div>
  );
};
export default Dashboard;
