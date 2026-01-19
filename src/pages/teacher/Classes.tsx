import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { useTranslation } from '@/i18n';

const TeacherClasses = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="glass-strong safe-top px-4 py-4">
        <h1 className="font-display text-xl font-bold">{t('teacher.myClasses')}</h1>
      </header>
      <main className="p-4 space-y-4">
        <GlassCard><p className="font-semibold">Группа "Солнышко"</p><p className="text-sm text-muted-foreground">8 {t('teacher.students')}</p></GlassCard>
        <GlassCard><p className="font-semibold">Группа "Звёздочки"</p><p className="text-sm text-muted-foreground">6 {t('teacher.students')}</p></GlassCard>
      </main>
      <GlassBottomNav variant="teacher" />
    </div>
  );
};
export default TeacherClasses;
