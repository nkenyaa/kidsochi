import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar, List, Grid3X3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
} from 'date-fns';
import { ru } from 'date-fns/locale';

export type ViewType = 'day' | 'week' | 'month';

interface ViewSwitcherProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export const ViewSwitcher: React.FC<ViewSwitcherProps> = ({ currentView, onViewChange }) => {
  const { t } = useTranslation();
  
  const views: { id: ViewType; label: string; icon: React.ElementType }[] = [
    { id: 'day', label: t('schedule.dayView'), icon: List },
    { id: 'week', label: t('schedule.weekView'), icon: Grid3X3 },
    { id: 'month', label: t('schedule.monthView'), icon: Calendar },
  ];

  return (
    <div className="flex gap-1 p-1 rounded-xl glass">
      {views.map((view) => {
        const Icon = view.icon;
        const isActive = currentView === view.id;
        
        return (
          <button
            key={view.id}
            onClick={() => onViewChange(view.id)}
            className={cn(
              'relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
              isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {isActive && (
              <motion.div
                layoutId="viewSwitcherBg"
                className="absolute inset-0 bg-background rounded-lg shadow-sm"
                transition={{ duration: 0.2 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{view.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};

interface DateNavigationProps {
  currentDate: Date;
  currentView: ViewType;
  onDateChange: (date: Date) => void;
  onToday: () => void;
}

export const DateNavigation: React.FC<DateNavigationProps> = ({
  currentDate,
  currentView,
  onDateChange,
  onToday,
}) => {
  const { t } = useTranslation();

  const navigatePrev = () => {
    switch (currentView) {
      case 'day':
        onDateChange(subDays(currentDate, 1));
        break;
      case 'week':
        onDateChange(subWeeks(currentDate, 1));
        break;
      case 'month':
        onDateChange(subMonths(currentDate, 1));
        break;
    }
  };

  const navigateNext = () => {
    switch (currentView) {
      case 'day':
        onDateChange(addDays(currentDate, 1));
        break;
      case 'week':
        onDateChange(addWeeks(currentDate, 1));
        break;
      case 'month':
        onDateChange(addMonths(currentDate, 1));
        break;
    }
  };

  const getDateLabel = () => {
    switch (currentView) {
      case 'day':
        return format(currentDate, "d MMMM yyyy, EEEE", { locale: ru });
      case 'week': {
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
        if (weekStart.getMonth() === weekEnd.getMonth()) {
          return `${format(weekStart, "d", { locale: ru })} – ${format(weekEnd, "d MMMM yyyy", { locale: ru })}`;
        }
        return `${format(weekStart, "d MMM", { locale: ru })} – ${format(weekEnd, "d MMM yyyy", { locale: ru })}`;
      }
      case 'month':
        return format(currentDate, "LLLL yyyy", { locale: ru });
    }
  };

  const isToday = isSameDay(currentDate, new Date());

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={navigatePrev}
          className="h-9 w-9 rounded-xl"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={navigateNext}
          className="h-9 w-9 rounded-xl"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      
      <AnimatePresence mode="wait">
        <motion.h2
          key={getDateLabel()}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="text-lg font-semibold capitalize min-w-[200px]"
        >
          {getDateLabel()}
        </motion.h2>
      </AnimatePresence>
      
      {!isToday && (
        <Button
          variant="outline"
          size="sm"
          onClick={onToday}
          className="ml-2 rounded-xl text-xs"
        >
          {t('schedule.today')}
        </Button>
      )}
    </div>
  );
};

// Export utility functions for views
export const getWeekDays = (date: Date): Date[] => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({
    start,
    end: endOfWeek(date, { weekStartsOn: 1 }),
  });
};

export const getMonthDays = (date: Date): Date[] => {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  
  return eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });
};

export const formatDayShort = (date: Date): string => {
  return format(date, 'EEE', { locale: ru });
};

export const formatDayNumber = (date: Date): string => {
  return format(date, 'd', { locale: ru });
};

export { isSameDay, isSameMonth };
