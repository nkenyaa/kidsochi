import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { useTranslation } from '@/i18n';
import { mockCurrentUser } from '@/data/mock';

const Profile = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="glass-strong safe-top px-4 py-4">
        <h1 className="font-display text-xl font-bold">{t('nav.profile')}</h1>
      </header>
      <main className="p-4">
        <GlassCard className="text-center">
          <div className="w-20 h-20 rounded-full bg-secondary mx-auto mb-4" />
          <h2 className="font-display font-bold text-xl">{mockCurrentUser.firstName} {mockCurrentUser.lastName}</h2>
          <p className="text-muted-foreground">{mockCurrentUser.email}</p>
        </GlassCard>
      </main>
      <GlassBottomNav />
    </div>
  );
};
export default Profile;
