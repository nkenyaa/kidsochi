import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { useTranslation } from '@/i18n';
const TeacherSchedule = () => {
  const { t } = useTranslation();
  return (<div className="min-h-screen bg-background pb-20"><header className="glass-strong safe-top px-4 py-4"><h1 className="font-display text-xl font-bold">{t('nav.schedule')}</h1></header><main className="p-4"><p className="text-muted-foreground">Расписание преподавателя</p></main><GlassBottomNav variant="teacher" /></div>);
};
export default TeacherSchedule;
