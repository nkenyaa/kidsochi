import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Bell, BellOff, BookOpen, Calendar, MessageCircle, 
  Megaphone, Image, Moon, Sun, Check, Loader2, Smartphone
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { usePushNotifications } from '@/hooks/use-push-notifications';

interface NotificationCategory {
  id: string;
  label: string;
  description: string;
  icon: typeof Bell;
  color: string;
  enabled: boolean;
}

interface DbPreferences {
  push_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
  homework_enabled: boolean;
  schedule_enabled: boolean;
  news_enabled: boolean;
  chat_enabled: boolean;
  albums_enabled: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
}

const NotificationSettings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isSupported: pushSupported, isSubscribed: pushSubscribed, loading: pushLoading, subscribe: subscribePush, unsubscribe: unsubscribePush } = usePushNotifications();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [categories, setCategories] = useState<NotificationCategory[]>([
    { id: 'homework', label: 'Домашние задания', description: 'Новые задания и результаты проверки', icon: BookOpen, color: 'pink', enabled: true },
    { id: 'schedule', label: 'Расписание', description: 'Изменения в расписании занятий', icon: Calendar, color: 'yellow', enabled: true },
    { id: 'chat', label: 'Сообщения', description: 'Новые сообщения от учителей', icon: MessageCircle, color: 'cyan', enabled: true },
    { id: 'news', label: 'Новости и объявления', description: 'Важные новости академии', icon: Megaphone, color: 'purple', enabled: true },
    { id: 'albums', label: 'Фотоальбомы', description: 'Новые фотографии с занятий', icon: Image, color: 'green', enabled: true },
  ]);

  const [channels, setChannels] = useState({
    push: true,
    email: true,
    sms: false,
  });

  const [quietHours, setQuietHours] = useState({
    enabled: false,
    start: '22:00',
    end: '08:00',
  });

  // Handle push notification toggle
  const handlePushToggle = async (enabled: boolean) => {
    if (enabled) {
      await subscribePush();
    } else {
      await unsubscribePush();
    }
  };

  // Load preferences from database
  useEffect(() => {
    const loadPreferences = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('notification_preferences')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setChannels({
            push: data.push_enabled,
            email: data.email_enabled,
            sms: data.sms_enabled,
          });

          setCategories(prev => prev.map(cat => ({
            ...cat,
            enabled: data[`${cat.id}_enabled` as keyof DbPreferences] as boolean ?? true,
          })));

          setQuietHours({
            enabled: data.quiet_hours_enabled,
            start: data.quiet_hours_start?.slice(0, 5) || '22:00',
            end: data.quiet_hours_end?.slice(0, 5) || '08:00',
          });
        }
      } catch (error) {
        console.error('Error loading preferences:', error);
        toast.error('Не удалось загрузить настройки');
      } finally {
        setLoading(false);
      }
    };

    loadPreferences();
  }, [user]);

  const toggleCategory = (id: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === id ? { ...cat, enabled: !cat.enabled } : cat
    ));
    setSaved(false);
  };

  const toggleChannel = (channel: keyof typeof channels) => {
    setChannels(prev => ({ ...prev, [channel]: !prev[channel] }));
    setSaved(false);
  };

  const handleSave = async () => {
    if (!user) {
      toast.error('Необходимо войти в систему');
      return;
    }

    setSaving(true);

    try {
      const preferences = {
        user_id: user.id,
        push_enabled: channels.push,
        email_enabled: channels.email,
        sms_enabled: channels.sms,
        homework_enabled: categories.find(c => c.id === 'homework')?.enabled ?? true,
        schedule_enabled: categories.find(c => c.id === 'schedule')?.enabled ?? true,
        news_enabled: categories.find(c => c.id === 'news')?.enabled ?? true,
        chat_enabled: categories.find(c => c.id === 'chat')?.enabled ?? true,
        albums_enabled: categories.find(c => c.id === 'albums')?.enabled ?? true,
        quiet_hours_enabled: quietHours.enabled,
        quiet_hours_start: quietHours.start,
        quiet_hours_end: quietHours.end,
      };

      const { error } = await supabase
        .from('notification_preferences')
        .upsert(preferences, { onConflict: 'user_id' });

      if (error) throw error;

      setSaved(true);
      toast.success('Настройки сохранены');
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Не удалось сохранить настройки');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-cyan" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary/80 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">Настройки уведомлений</h1>
              <p className="text-sm text-muted-foreground">Управляйте уведомлениями</p>
            </div>
          </div>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* Push Notifications (Web Push) */}
        {pushSupported && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">Push-уведомления на устройство</h2>
            <GlassCard>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent-cyan/15 flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Уведомления на это устройство</p>
                    <p className="text-sm text-muted-foreground">
                      {pushSubscribed ? 'Включены' : 'Получайте уведомления даже когда приложение закрыто'}
                    </p>
                  </div>
                </div>
                {pushLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                ) : (
                  <Switch checked={pushSubscribed} onCheckedChange={handlePushToggle} />
                )}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Notification Channels */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">Способы доставки</h2>
          <GlassCard className="divide-y divide-border">
            <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-cyan/15 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-accent-cyan" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Push в приложении</p>
                  <p className="text-sm text-muted-foreground">Уведомления при открытом приложении</p>
                </div>
              </div>
              <Switch checked={channels.push} onCheckedChange={() => toggleChannel('push')} />
            </div>
            <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-purple/15 flex items-center justify-center">
                  <svg className="w-5 h-5 text-accent-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-foreground">Email</p>
                  <p className="text-sm text-muted-foreground">Дублировать на почту</p>
                </div>
              </div>
              <Switch checked={channels.email} onCheckedChange={() => toggleChannel('email')} />
            </div>
            <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-green/15 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-accent-green" />
                </div>
                <div>
                  <p className="font-medium text-foreground">SMS</p>
                  <p className="text-sm text-muted-foreground">Только срочные</p>
                </div>
              </div>
              <Switch checked={channels.sms} onCheckedChange={() => toggleChannel('sms')} />
            </div>
          </GlassCard>
        </motion.div>

        {/* Notification Categories */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">Категории уведомлений</h2>
          <GlassCard className="divide-y divide-border">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <div key={category.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-accent-${category.color}/15 flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 text-accent-${category.color}`} />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{category.label}</p>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                    </div>
                  </div>
                  <Switch checked={category.enabled} onCheckedChange={() => toggleCategory(category.id)} />
                </div>
              );
            })}
          </GlassCard>
        </motion.div>

        {/* Quiet Hours */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">Тихий режим</h2>
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-yellow/15 flex items-center justify-center">
                  <Moon className="w-5 h-5 text-accent-yellow" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Не беспокоить</p>
                  <p className="text-sm text-muted-foreground">Отключить звуки в указанное время</p>
                </div>
              </div>
              <Switch 
                checked={quietHours.enabled} 
                onCheckedChange={(enabled) => {
                  setQuietHours(prev => ({ ...prev, enabled }));
                  setSaved(false);
                }} 
              />
            </div>

            {quietHours.enabled && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }}
                className="pt-4 border-t border-border"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <label className="text-sm text-muted-foreground mb-2 block">С</label>
                    <div className="relative">
                      <Moon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input 
                        type="time" 
                        value={quietHours.start}
                        onChange={(e) => {
                          setQuietHours(prev => ({ ...prev, start: e.target.value }));
                          setSaved(false);
                        }}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-accent-cyan"
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-muted-foreground mb-2 block">До</label>
                    <div className="relative">
                      <Sun className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input 
                        type="time" 
                        value={quietHours.end}
                        onChange={(e) => {
                          setQuietHours(prev => ({ ...prev, end: e.target.value }));
                          setSaved(false);
                        }}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-accent-cyan"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </GlassCard>
        </motion.div>

        {/* Disable All */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <GlassCard className="border-destructive/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-destructive/15 flex items-center justify-center">
                  <BellOff className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Отключить все уведомления</p>
                  <p className="text-sm text-muted-foreground">Временно приостановить</p>
                </div>
              </div>
              <Switch 
                checked={!channels.push && !channels.email && !channels.sms}
                onCheckedChange={(disabled) => {
                  if (disabled) {
                    setChannels({ push: false, email: false, sms: false });
                  } else {
                    setChannels({ push: true, email: true, sms: false });
                  }
                  setSaved(false);
                }}
              />
            </div>
          </GlassCard>
        </motion.div>

        {/* Save Button */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <button 
            onClick={handleSave}
            disabled={saving}
            className={`w-full py-4 rounded-2xl font-semibold text-white transition-all disabled:opacity-70 ${
              saved 
                ? 'bg-accent-green' 
                : 'bg-gradient-to-r from-accent-cyan to-accent-pink hover:opacity-90'
            }`}
          >
            {saving ? (
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            ) : saved ? (
              <span className="flex items-center justify-center gap-2">
                <Check className="w-5 h-5" />
                Сохранено
              </span>
            ) : (
              'Сохранить настройки'
            )}
          </button>
        </motion.div>
      </main>

      <GlassBottomNav />
    </div>
  );
};

export default NotificationSettings;