import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  MapPin,
  Newspaper,
  Calendar,
  Image,
  HelpCircle,
  Bell,
  LayoutDashboard,
  Shield,
  FileText,
  ChevronLeft,
  Menu,
  LogOut,
  UserCog,
  Baby,
  GraduationCap,
  UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';

interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
  badge?: number;
}

const mainNav: NavItem[] = [
  { href: '/admin', icon: LayoutDashboard, label: 'Обзор' },
  { href: '/admin/registrations', icon: UserPlus, label: 'Регистрации' },
  { href: '/admin/users', icon: Users, label: 'Пользователи' },
  { href: '/admin/roles', icon: UserCog, label: 'Роли' },
  { href: '/admin/children', icon: Baby, label: 'Дети' },
  { href: '/admin/teachers', icon: GraduationCap, label: 'Учителя' },
  { href: '/admin/branches', icon: MapPin, label: 'Филиалы' },
];

const contentNav: NavItem[] = [
  { href: '/admin/news', icon: Newspaper, label: 'Новости' },
  { href: '/admin/albums', icon: Image, label: 'Модерация' },
  { href: '/admin/faq', icon: HelpCircle, label: 'База знаний' },
];

const operationsNav: NavItem[] = [
  { href: '/admin/schedule', icon: Calendar, label: 'Расписание' },
  { href: '/admin/notifications', icon: Bell, label: 'Уведомления' },
  { href: '/admin/consents', icon: Shield, label: 'Согласия' },
  { href: '/admin/audit', icon: FileText, label: 'Аудит' },
];

interface AdminLayoutProps {
  children?: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const location = useLocation();
  const { signOut } = useAuth();

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  const NavSection = ({ items, title }: { items: NavItem[]; title?: string }) => (
    <div className="space-y-1">
      {title && !collapsed && (
        <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </p>
      )}
      {items.map((item) => (
        <Link
          key={item.href}
          to={item.href}
          onClick={() => setMobileOpen(false)}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
            'hover:bg-accent/10',
            isActive(item.href)
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'text-foreground/70 hover:text-foreground'
          )}
        >
          <item.icon className={cn('w-5 h-5 flex-shrink-0', collapsed && 'mx-auto')} />
          {!collapsed && (
            <>
              <span className="font-medium flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                  {item.badge}
                </Badge>
              )}
            </>
          )}
        </Link>
      ))}
    </div>
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={cn(
        'flex items-center h-16 px-4 border-b border-border/50',
        collapsed ? 'justify-center' : 'justify-between'
      )}>
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-cyan to-accent-pink flex items-center justify-center">
              <span className="text-white font-bold text-sm">KA</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-sm">Kids Academy</h1>
              <p className="text-xs text-muted-foreground">Админ-панель</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex h-8 w-8"
        >
          <ChevronLeft className={cn('w-4 h-4 transition-transform', collapsed && 'rotate-180')} />
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-6">
          <NavSection items={mainNav} />
          <Separator className="opacity-50" />
          <NavSection items={contentNav} title="Контент" />
          <Separator className="opacity-50" />
          <NavSection items={operationsNav} title="Операции" />
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-3 border-t border-border/50">
        <Button
          variant="ghost"
          onClick={signOut}
          className={cn(
            'w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10',
            collapsed && 'justify-center px-0'
          )}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span>Выйти</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 glass-strong z-50 flex items-center px-4 gap-3">
        <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)}>
          <Menu className="w-5 h-5" />
        </Button>
        <span className="font-display font-bold">Админ-панель</span>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="lg:hidden fixed inset-0 bg-black/50 z-50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: mobileOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="lg:hidden fixed left-0 top-0 bottom-0 w-72 glass-strong z-50"
      >
        <SidebarContent />
      </motion.div>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="hidden lg:block fixed left-0 top-0 bottom-0 border-r border-border/50 bg-card z-40"
      >
        <SidebarContent />
      </motion.aside>

      {/* Main Content */}
      <main
        className={cn(
          'flex-1 min-h-screen transition-all duration-300',
          'pt-14 lg:pt-0',
          collapsed ? 'lg:ml-[72px]' : 'lg:ml-64'
        )}
      >
        {children || <Outlet />}
      </main>
    </div>
  );
};

export default AdminLayout;
