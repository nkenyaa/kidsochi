import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Calendar, BookOpen, MessageCircle, Bell, ChevronRight, Clock,
  MapPin, AlertCircle, CheckCircle2, User, Image, Megaphone, Settings
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { Chip } from '@/components/ui/chip';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { 
  mockTodaySchedule, mockHomeworkItems, mockNotifications, mockAnnouncements,
  formatRelativeTime, formatDueDate, notificationTypeLabels
} from '@/data/dashboard-mock';
import type { AccentColor } from '@/types';

const colorVariantMap: Record<AccentColor, 'cyan' | 'yellow' | 'green' | 'pink' | 'purple'> = {
  cyan: 'cyan', yellow: 'yellow', green: 'green', pink: 'pink', purple: 'purple',
};

const Dashboard = () => {
  const { t } = useTranslation();
  const { profile, selectedChild, role } = useAuth();
  const unreadCount = mockNotifications.filter(n => !n.isRead).length;
  
  const now = new Date();
  const currentHour = now.getHours();
  const greeting = currentHour < 12 ? 'Доброе утро' : currentHour < 18 ? 'Добрый день' : 'Добрый вечер';
  
  // Find current/next lesson
  const upcomingLessons = mockTodaySchedule.filter(e => e.endTime > now);
  const currentLesson = upcomingLessons.find(e => e.startTime <= now && e.endTime > now);
  const nextLesson = upcomingLessons.find(e => e.startTime > now);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{greeting},</p>
              <h1 className="font-display text-xl font-bold text-foreground">
                {role === 'parent' && selectedChild ? selectedChild.firstName : profile?.full_name?.split(' ')[0] || 'Пользователь'}!
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/notifications" className="relative p-3 rounded-xl glass hover:bg-secondary/80 transition-colors">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent-pink text-white text-xs flex items-center justify-center font-semibold">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" className="p-3 rounded-xl glass hover:bg-secondary/80 transition-colors">
                <Settings className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Child Selector for Parents */}
          {role === 'parent' && selectedChild && (
            <div className="mt-3 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-accent-cyan/20 flex items-center justify-center text-sm font-semibold text-accent-cyan">
                {selectedChild.firstName[0]}
              </div>
              <span className="text-sm text-muted-foreground">
                {selectedChild.firstName} {selectedChild.lastName}
              </span>
            </div>
          )}
        </div>
      </header>

      <main className="p-4 space-y-4">
        {/* Current/Next Lesson Banner */}
        {(currentLesson || nextLesson) && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <GlassCard 
              className={`p-4 border-l-4 ${currentLesson ? 'border-l-accent-green bg-accent-green/5' : 'border-l-accent-cyan'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    currentLesson ? 'bg-accent-green/20' : 'bg-accent-cyan/20'
                  }`}>
                    {currentLesson ? (
                      <div className="w-3 h-3 rounded-full bg-accent-green animate-pulse" />
                    ) : (
                      <Clock className="w-5 h-5 text-accent-cyan" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {currentLesson ? 'Сейчас идёт' : 'Следующее занятие'}
                    </p>
                    <p className="font-semibold text-foreground">
                      {(currentLesson || nextLesson)?.title}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">
                    {(currentLesson || nextLesson)?.startTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                    <MapPin className="w-3 h-3" />
                    {(currentLesson || nextLesson)?.location}
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Announcements */}
        {mockAnnouncements.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <div className="space-y-2">
              {mockAnnouncements.slice(0, 1).map((announcement) => (
                <Link key={announcement.id} to={`/news/${announcement.slug}`}>
                  <GlassCard hover className="p-4 border-l-4 border-l-accent-pink">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-pink/20 flex items-center justify-center flex-shrink-0">
                        <Megaphone className="w-5 h-5 text-accent-pink" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {announcement.isUrgent && <Chip variant="pink" size="sm">Срочно</Chip>}
                        </div>
                        <p className="font-medium text-foreground line-clamp-1">{announcement.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">{announcement.excerpt}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3">
          <Link to="/chat">
            <GlassCard hover className="p-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-accent-cyan/15 flex items-center justify-center mx-auto mb-2">
                <MessageCircle className="w-6 h-6 text-accent-cyan" />
              </div>
              <p className="text-xs font-medium text-foreground">Написать учителю</p>
            </GlassCard>
          </Link>
          <Link to="/schedule">
            <GlassCard hover className="p-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-accent-yellow/15 flex items-center justify-center mx-auto mb-2">
                <Calendar className="w-6 h-6 text-accent-yellow" />
              </div>
              <p className="text-xs font-medium text-foreground">Расписание</p>
            </GlassCard>
          </Link>
          <Link to="/homework">
            <GlassCard hover className="p-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-accent-pink/15 flex items-center justify-center mx-auto mb-2">
                <BookOpen className="w-6 h-6 text-accent-pink" />
              </div>
              <p className="text-xs font-medium text-foreground">Домашнее задание</p>
            </GlassCard>
          </Link>
        </motion.div>

        {/* Today's Schedule */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-cyan/15 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-accent-cyan" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Сегодня</h2>
                  <p className="text-xs text-muted-foreground">
                    {now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                </div>
              </div>
              <Link to="/schedule" className="text-accent-cyan text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
                Всё<ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {mockTodaySchedule.length > 0 ? (
              <div className="space-y-3">
                {mockTodaySchedule.map((event, index) => {
                  const isPast = event.endTime < now;
                  const isCurrent = event.startTime <= now && event.endTime > now;
                  
                  return (
                    <div key={event.id} className={`flex items-center gap-3 py-3 ${
                      index < mockTodaySchedule.length - 1 ? 'border-b border-border' : ''
                    } ${isPast ? 'opacity-50' : ''}`}>
                      <div className="text-center w-14 flex-shrink-0">
                        <p className={`text-sm font-semibold ${isCurrent ? 'text-accent-green' : 'text-foreground'}`}>
                          {event.startTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {event.endTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className={`w-1 h-12 rounded-full bg-accent-${event.color}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{event.title}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" />{event.location}
                        </p>
                      </div>
                      {isCurrent && (
                        <Chip variant="green" size="sm">Сейчас</Chip>
                      )}
                      {isPast && (
                        <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">{t('dashboard.schedule.noClasses')}</p>
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Homework */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-pink/15 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-accent-pink" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">{t('dashboard.homework.title')}</h2>
                  <p className="text-xs text-muted-foreground">{mockHomeworkItems.length} заданий</p>
                </div>
              </div>
              <Link to="/homework" className="text-accent-cyan text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
                Все<ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {mockHomeworkItems.length > 0 ? (
              <div className="space-y-3">
                {mockHomeworkItems.slice(0, 3).map((hw, index) => {
                  const due = formatDueDate(hw.dueDate);
                  
                  return (
                    <Link key={hw.id} to="/homework" className="block">
                      <div className={`flex items-center gap-3 py-3 ${
                        index < Math.min(mockHomeworkItems.length, 3) - 1 ? 'border-b border-border' : ''
                      }`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          due.isOverdue ? 'bg-destructive/15' : due.isUrgent ? 'bg-accent-yellow/15' : 'bg-secondary'
                        }`}>
                          {due.isOverdue ? (
                            <AlertCircle className="w-5 h-5 text-destructive" />
                          ) : (
                            <BookOpen className={`w-5 h-5 ${due.isUrgent ? 'text-accent-yellow' : 'text-muted-foreground'}`} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground line-clamp-1">{hw.title}</p>
                          <p className="text-sm text-muted-foreground line-clamp-1">{hw.description}</p>
                        </div>
                        <Chip 
                          variant={due.isOverdue ? 'pink' : due.isUrgent ? 'yellow' : 'muted'} 
                          size="sm"
                        >
                          {due.text}
                        </Chip>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-accent-green mx-auto mb-2" />
                <p className="text-muted-foreground">Все задания выполнены!</p>
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Recent Notifications Preview */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-purple/15 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-accent-purple" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Уведомления</h2>
                  {unreadCount > 0 && (
                    <p className="text-xs text-muted-foreground">{unreadCount} новых</p>
                  )}
                </div>
              </div>
              <Link to="/notifications" className="text-accent-cyan text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
                Все<ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-2">
              {mockNotifications.slice(0, 3).map((notification) => {
                const typeInfo = notificationTypeLabels[notification.type] || { label: 'Уведомление', color: 'muted' };
                
                return (
                  <div key={notification.id} className={`flex items-start gap-3 py-2 ${!notification.isRead ? 'bg-accent-cyan/5 -mx-2 px-2 rounded-lg' : ''}`}>
                    {!notification.isRead && (
                      <div className="w-2 h-2 rounded-full bg-accent-cyan mt-2 flex-shrink-0" />
                    )}
                    <div className={`flex-1 min-w-0 ${notification.isRead ? 'ml-4' : ''}`}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <Chip variant={typeInfo.color as any} size="sm">{typeInfo.label}</Chip>
                        <span className="text-xs text-muted-foreground">{formatRelativeTime(notification.createdAt)}</span>
                      </div>
                      <p className={`text-sm ${notification.isRead ? 'text-muted-foreground' : 'text-foreground'}`}>
                        {notification.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>
      </main>

      <GlassBottomNav />
    </div>
  );
};

export default Dashboard;
