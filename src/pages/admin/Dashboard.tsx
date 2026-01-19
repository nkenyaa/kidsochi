import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  MapPin,
  Newspaper,
  Calendar,
  Image,
  HelpCircle,
  Bell,
  Shield,
  FileText,
  TrendingUp,
  UserCheck,
  Building2,
  GraduationCap,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { adminStats, auditStore, auditActionLabels } from '@/data/admin-store';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

const quickLinks = [
  { href: '/admin/users', icon: Users, label: 'Пользователи', color: 'cyan', description: 'Управление аккаунтами' },
  { href: '/admin/branches', icon: MapPin, label: 'Филиалы', color: 'green', description: 'Локации и группы' },
  { href: '/admin/news', icon: Newspaper, label: 'Новости', color: 'pink', description: 'Публикации' },
  { href: '/admin/schedule', icon: Calendar, label: 'Расписание', color: 'yellow', description: 'Занятия' },
  { href: '/admin/albums', icon: Image, label: 'Модерация', color: 'purple', description: 'Фото и альбомы' },
  { href: '/admin/faq', icon: HelpCircle, label: 'База знаний', color: 'cyan', description: 'FAQ для ассистента' },
  { href: '/admin/notifications', icon: Bell, label: 'Уведомления', color: 'pink', description: 'Push-рассылки' },
  { href: '/admin/consents', icon: Shield, label: 'Согласия', color: 'green', description: 'GDPR и разрешения' },
  { href: '/admin/audit', icon: FileText, label: 'Аудит', color: 'yellow', description: 'Журнал действий' },
];

const statCards = [
  { label: 'Всего пользователей', value: adminStats.getTotalUsers, icon: Users, color: 'cyan' },
  { label: 'Активных', value: adminStats.getActiveUsers, icon: UserCheck, color: 'green' },
  { label: 'Учеников', value: adminStats.getTotalStudents, icon: GraduationCap, color: 'pink' },
  { label: 'Филиалов', value: adminStats.getActiveBranches, icon: Building2, color: 'purple' },
];

const AdminDashboard: React.FC = () => {
  const recentAudit = auditStore.getRecent(5);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl font-bold">Панель управления</h1>
        <p className="text-muted-foreground">Добро пожаловать в админ-панель Kids Academy</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value()}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl bg-accent-${stat.color}/15 flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 text-accent-${stat.color}`} />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Быстрый доступ</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickLinks.map((link, index) => (
            <motion.div
              key={link.href}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={link.href}>
                <GlassCard hover className="p-4 text-center h-full">
                  <div className={`w-12 h-12 mx-auto rounded-xl bg-accent-${link.color}/15 flex items-center justify-center mb-3`}>
                    <link.icon className={`w-6 h-6 text-accent-${link.color}`} />
                  </div>
                  <p className="font-medium text-sm">{link.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{link.description}</p>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold">Последние действия</h2>
            <Link to="/admin/audit" className="text-sm text-accent-cyan hover:underline">
              Все записи
            </Link>
          </div>
          <div className="space-y-3">
            {recentAudit.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {auditActionLabels[entry.action]}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {entry.userName} • {entry.entityName || entry.entityId}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground whitespace-nowrap">
                  {format(entry.createdAt, 'HH:mm', { locale: ru })}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold">Статистика</h2>
            <Badge variant="secondary" className="gap-1">
              <TrendingUp className="w-3 h-3" />
              +12%
            </Badge>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-border/50">
              <span className="text-sm">Преподавателей</span>
              <span className="font-semibold">{adminStats.getTotalTeachers()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border/50">
              <span className="text-sm">Родителей</span>
              <span className="font-semibold">{adminStats.getTotalParents()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border/50">
              <span className="text-sm">Групп активных</span>
              <span className="font-semibold">{adminStats.getActiveGroups()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border/50">
              <span className="text-sm">Новостей опубликовано</span>
              <span className="font-semibold">{adminStats.getPublishedNews()}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm">Черновиков уведомлений</span>
              <span className="font-semibold">{adminStats.getPendingNotifications()}</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default AdminDashboard;
