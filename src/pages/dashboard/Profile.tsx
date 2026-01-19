import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Mail, Phone, Shield, Bell, LogOut, ChevronRight, 
  User, Lock, Palette, HelpCircle, FileText, Loader2
} from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { AvatarUpload } from '@/components/ui/avatar-upload';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface SettingsItem {
  icon: React.ElementType;
  label: string;
  description?: string;
  href?: string;
  action?: () => void;
  color?: string;
}

const Profile = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, profile, role, signOut, refreshProfile, isLoading } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || null);

  const handleAvatarChange = async (url: string) => {
    setAvatarUrl(url);
    await refreshProfile();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    toast.success('Вы вышли из системы');
  };

  const accountSettings: SettingsItem[] = [
    {
      icon: User,
      label: 'Личные данные',
      description: 'Имя, контакты, дата рождения',
      href: '/profile/personal',
    },
    {
      icon: Lock,
      label: 'Безопасность',
      description: 'Пароль и двухфакторная аутентификация',
      href: '/profile/security',
    },
    {
      icon: Bell,
      label: 'Уведомления',
      description: 'Настройка push и email уведомлений',
      href: '/notifications/settings',
    },
  ];

  const appSettings: SettingsItem[] = [
    {
      icon: Palette,
      label: 'Внешний вид',
      description: 'Тема и оформление',
      href: '/profile/appearance',
    },
    {
      icon: HelpCircle,
      label: 'Помощь',
      description: 'FAQ и поддержка',
      href: '/concierge',
    },
    {
      icon: FileText,
      label: 'О приложении',
      description: 'Версия и правовая информация',
      href: '/about',
    },
  ];

  const roleLabels: Record<string, string> = {
    admin: 'Администратор',
    teacher: 'Педагог',
    parent: 'Родитель',
    student: 'Ученик',
    guest: 'Гость',
  };

  const roleColors: Record<string, string> = {
    admin: 'bg-accent-purple/15 text-accent-purple',
    teacher: 'bg-accent-yellow/15 text-accent-yellow',
    parent: 'bg-accent-cyan/15 text-accent-cyan',
    student: 'bg-accent-pink/15 text-accent-pink',
    guest: 'bg-muted text-muted-foreground',
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const SettingsGroup = ({ items, title }: { items: SettingsItem[]; title: string }) => (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground px-1">{title}</h3>
      <GlassCard className="divide-y divide-border">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.label}
              whileTap={{ scale: 0.98 }}
              onClick={() => item.href ? navigate(item.href) : item.action?.()}
              className="w-full flex items-center gap-4 p-4 text-left hover:bg-secondary/50 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color || 'bg-secondary'}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{item.label}</p>
                {item.description && (
                  <p className="text-sm text-muted-foreground line-clamp-1">{item.description}</p>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </motion.button>
          );
        })}
      </GlassCard>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
        <h1 className="font-display text-xl font-bold">{t('nav.profile')}</h1>
      </header>

      <main className="p-4 space-y-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GlassCard className="p-6">
            <div className="flex flex-col items-center text-center">
              {/* Avatar with Upload */}
              {user && (
                <AvatarUpload
                  currentAvatarUrl={avatarUrl}
                  userId={user.id}
                  onAvatarChange={handleAvatarChange}
                  size="lg"
                />
              )}

              {/* Name and Email */}
              <div className="mt-4 space-y-1">
                <h2 className="font-display font-bold text-xl">
                  {profile?.full_name || 'Пользователь'}
                </h2>
                <p className="text-muted-foreground flex items-center justify-center gap-1">
                  <Mail className="w-4 h-4" />
                  {profile?.email || user?.email}
                </p>
                {profile?.phone && (
                  <p className="text-muted-foreground flex items-center justify-center gap-1">
                    <Phone className="w-4 h-4" />
                    {profile.phone}
                  </p>
                )}
              </div>

              {/* Role Badge */}
              <div className={`mt-4 px-4 py-2 rounded-full flex items-center gap-2 ${roleColors[role]}`}>
                <Shield className="w-4 h-4" />
                <span className="text-sm font-medium">{roleLabels[role]}</span>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Account Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <SettingsGroup items={accountSettings} title="Аккаунт" />
        </motion.div>

        {/* App Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <SettingsGroup items={appSettings} title="Приложение" />
        </motion.div>

        {/* Logout Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            variant="outline"
            onClick={handleSignOut}
            className="w-full py-6 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Выйти из аккаунта
          </Button>
        </motion.div>

        {/* App Version */}
        <p className="text-center text-xs text-muted-foreground">
          Kids Academy v1.0.0
        </p>
      </main>

      <GlassBottomNav />
    </div>
  );
};

export default Profile;
