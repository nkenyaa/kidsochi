import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, BookOpen, MessageCircle, User, Bell } from 'lucide-react';
import { useTranslation } from '@/i18n';
import { useRealtimeNotifications } from '@/hooks/use-realtime-notifications';

interface NavItem {
  icon: React.ElementType;
  label: string;
  href: string;
  badge?: number;
}

interface GlassBottomNavProps {
  className?: string;
  variant?: 'parent' | 'teacher';
}

const GlassBottomNav = React.forwardRef<HTMLElement, GlassBottomNavProps>(
  ({ className, variant = 'parent' }, ref) => {
    const location = useLocation();
    const { t } = useTranslation();
    const { unreadCount } = useRealtimeNotifications();

    const parentNavItems: NavItem[] = [
      { icon: Home, label: t('nav.today'), href: '/dashboard' },
      { icon: Calendar, label: t('nav.schedule'), href: '/schedule' },
      { icon: Bell, label: 'Уведомления', href: '/notifications', badge: unreadCount },
      { icon: MessageCircle, label: t('nav.chat'), href: '/chat' },
      { icon: User, label: t('nav.profile'), href: '/profile' },
    ];

    const teacherNavItems: NavItem[] = [
      { icon: Home, label: t('nav.classes'), href: '/teacher/classes' },
      { icon: Calendar, label: t('nav.schedule'), href: '/teacher/schedule' },
      { icon: Bell, label: 'Уведомления', href: '/notifications', badge: unreadCount },
      { icon: MessageCircle, label: t('nav.chat'), href: '/teacher/chats' },
      { icon: User, label: t('nav.profile'), href: '/profile' },
    ];

    const navItems = variant === 'teacher' ? teacherNavItems : parentNavItems;

    return (
      <motion.nav
        ref={ref}
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className={cn(
          'fixed bottom-0 left-0 right-0 z-50 glass-strong safe-bottom',
          'border-t border-glass-border',
          className
        )}
      >
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href || 
              (item.href === '/notifications' && location.pathname.startsWith('/notifications'));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl transition-all duration-200 relative',
                  isActive
                    ? 'text-accent-cyan'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="relative"
                >
                  <Icon className="w-5 h-5" />
                  {item.badge && item.badge > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent-pink text-white text-[10px] font-bold flex items-center justify-center"
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </motion.span>
                  )}
                </motion.div>
                <span className="text-[10px] font-medium">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-accent-cyan"
                    transition={{ duration: 0.3 }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </motion.nav>
    );
  }
);

GlassBottomNav.displayName = 'GlassBottomNav';

export { GlassBottomNav };