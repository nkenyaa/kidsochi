import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Bell, Check, CheckCheck, Trash2, Settings,
  BookOpen, Calendar, MessageCircle, Image, Megaphone, Star
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { Chip } from '@/components/ui/chip';
import { useTranslation } from '@/i18n';
import { mockNotifications, formatRelativeTime, notificationTypeLabels } from '@/data/dashboard-mock';
import type { Notification, NotificationType } from '@/types';

const notificationIcons: Record<NotificationType, typeof Bell> = {
  homework_new: BookOpen,
  homework_graded: Star,
  schedule_change: Calendar,
  message_new: MessageCircle,
  news_published: Megaphone,
  album_new: Image,
  announcement: Megaphone,
};

const Notifications = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.isRead)
    : notifications;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getNotificationLink = (notification: Notification): string => {
    switch (notification.type) {
      case 'homework_new':
      case 'homework_graded':
        return '/homework';
      case 'schedule_change':
        return '/schedule';
      case 'message_new':
        return '/chat';
      case 'album_new':
        return '/gallery';
      case 'news_published':
      case 'announcement':
        return '/news';
      default:
        return '/dashboard';
    }
  };

  // Group notifications by date
  const groupedNotifications = filteredNotifications.reduce((groups, notification) => {
    const date = notification.createdAt.toDateString();
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    let groupLabel: string;
    if (date === today) groupLabel = 'Сегодня';
    else if (date === yesterday) groupLabel = 'Вчера';
    else groupLabel = notification.createdAt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    
    if (!groups[groupLabel]) groups[groupLabel] = [];
    groups[groupLabel].push(notification);
    return groups;
  }, {} as Record<string, Notification[]>);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary/80 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-display text-xl font-bold text-foreground">Уведомления</h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-muted-foreground">{unreadCount} непрочитанных</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="p-2 rounded-xl hover:bg-secondary/80 transition-colors" title="Прочитать все">
                  <CheckCheck className="w-5 h-5 text-accent-cyan" />
                </button>
              )}
              <Link to="/notifications/settings" className="p-2 rounded-xl hover:bg-secondary/80 transition-colors">
                <Settings className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2">
            <button onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === 'all' ? 'bg-accent-cyan text-white' : 'bg-secondary hover:bg-secondary/80'
              }`}>
              Все
            </button>
            <button onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                filter === 'unread' ? 'bg-accent-cyan text-white' : 'bg-secondary hover:bg-secondary/80'
              }`}>
              Непрочитанные
              {unreadCount > 0 && (
                <span className={`w-5 h-5 rounded-full text-xs flex items-center justify-center ${
                  filter === 'unread' ? 'bg-white/20' : 'bg-accent-pink text-white'
                }`}>
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="p-4">
        {filteredNotifications.length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedNotifications).map(([date, items]) => (
              <div key={date}>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">{date}</h3>
                <div className="space-y-2">
                  <AnimatePresence mode="popLayout">
                    {items.map((notification) => {
                      const typeInfo = notificationTypeLabels[notification.type] || { label: 'Уведомление', color: 'muted' };
                      const Icon = notificationIcons[notification.type] || Bell;
                      
                      return (
                        <motion.div
                          key={notification.id}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20, height: 0 }}
                        >
                          <GlassCard 
                            className={`p-4 ${!notification.isRead ? 'border-l-4 border-l-accent-cyan' : ''}`}
                            onClick={() => {
                              markAsRead(notification.id);
                              navigate(getNotificationLink(notification));
                            }}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-accent-${typeInfo.color}/15`}>
                                <Icon className={`w-5 h-5 text-accent-${typeInfo.color}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <Chip variant={typeInfo.color as any} size="sm">{typeInfo.label}</Chip>
                                  <span className="text-xs text-muted-foreground">
                                    {formatRelativeTime(notification.createdAt)}
                                  </span>
                                </div>
                                <p className={`font-medium ${notification.isRead ? 'text-muted-foreground' : 'text-foreground'}`}>
                                  {notification.title}
                                </p>
                                <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                                  {notification.body}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                {!notification.isRead && (
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); markAsRead(notification.id); }}
                                    className="p-2 rounded-lg hover:bg-secondary transition-colors"
                                    title="Отметить прочитанным"
                                  >
                                    <Check className="w-4 h-4 text-accent-green" />
                                  </button>
                                )}
                                <button 
                                  onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
                                  className="p-2 rounded-lg hover:bg-secondary transition-colors"
                                  title="Удалить"
                                >
                                  <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                                </button>
                              </div>
                            </div>
                          </GlassCard>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <GlassCard className="text-center py-16">
              <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                {filter === 'unread' ? 'Нет непрочитанных' : 'Нет уведомлений'}
              </h3>
              <p className="text-muted-foreground">
                {filter === 'unread' 
                  ? 'Все уведомления прочитаны' 
                  : 'Здесь будут появляться уведомления'}
              </p>
            </GlassCard>
          </motion.div>
        )}
      </main>

      <GlassBottomNav />
    </div>
  );
};

export default Notifications;
