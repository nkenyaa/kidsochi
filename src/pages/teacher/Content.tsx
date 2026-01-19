import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { useTranslation } from '@/i18n';
const TeacherContent = () => {
  const { t } = useTranslation();
  return (<div className="min-h-screen bg-background pb-20"><header className="glass-strong safe-top px-4 py-4"><h1 className="font-display text-xl font-bold">{t('nav.content')}</h1></header><main className="p-4"><p className="text-muted-foreground">Управление контентом</p></main><GlassBottomNav variant="teacher" /></div>);
};
export default TeacherContent;
