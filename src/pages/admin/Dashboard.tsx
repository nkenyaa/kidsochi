import { GlassCard } from '@/components/ui/glass-card';
import { useTranslation } from '@/i18n';
import { Link } from 'react-router-dom';
import { Users, MapPin, Newspaper, Calendar, Image, HelpCircle, Bell } from 'lucide-react';

const adminLinks = [
  { href: '/admin/users', icon: Users, label: 'Пользователи', color: 'cyan' },
  { href: '/admin/branches', icon: MapPin, label: 'Филиалы', color: 'green' },
  { href: '/admin/news', icon: Newspaper, label: 'Новости', color: 'pink' },
  { href: '/admin/schedule', icon: Calendar, label: 'Расписание', color: 'yellow' },
  { href: '/admin/albums', icon: Image, label: 'Альбомы', color: 'purple' },
  { href: '/admin/faq', icon: HelpCircle, label: 'FAQ', color: 'cyan' },
  { href: '/admin/notifications', icon: Bell, label: 'Уведомления', color: 'pink' },
];

const AdminDashboard = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <header className="glass-strong px-4 py-4"><h1 className="font-display text-xl font-bold">{t('admin.dashboard')}</h1></header>
      <main className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
        {adminLinks.map((link) => (
          <Link key={link.href} to={link.href}>
            <GlassCard hover className="text-center py-8">
              <link.icon className={`w-8 h-8 mx-auto mb-3 text-accent-${link.color}`} />
              <p className="font-medium">{link.label}</p>
            </GlassCard>
          </Link>
        ))}
      </main>
    </div>
  );
};
export default AdminDashboard;
