import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { getMonthDays, formatDayNumber, isSameDay, isSameMonth } from './ScheduleViews';
import type { ScheduleEvent } from '@/data/schedule-mock';
import { getEventsForDay } from '@/data/schedule-mock';

interface MonthViewProps {
  events: ScheduleEvent[];
  currentDate: Date;
  onDayClick: (date: Date) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  events,
  currentDate,
  onDayClick,
}) => {
  const { t } = useTranslation();
  const monthDays = getMonthDays(currentDate);
  const today = new Date();
  
  const weekDayNames = t('time.daysShort') as unknown as string[];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-1">
        {weekDayNames.map((day, index) => (
          <div
            key={day}
            className={cn(
              'text-center text-xs font-medium py-2',
              index === 5 || index === 6 ? 'text-muted-foreground/70' : 'text-muted-foreground'
            )}
          >
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {monthDays.map((day, index) => {
          const dayEvents = getEventsForDay(events, day);
          const isToday = isSameDay(day, today);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const hasChanges = dayEvents.some(e => e.isChanged || e.isSubstitution);
          const hasCancellations = dayEvents.some(e => e.isCancelled);
          
          return (
            <motion.button
              key={day.toISOString()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.01 }}
              onClick={() => onDayClick(day)}
              className={cn(
                'relative aspect-square p-1 rounded-xl transition-all',
                'hover:bg-muted/50 hover:scale-105',
                !isCurrentMonth && 'opacity-40',
                isToday && 'ring-2 ring-accent-cyan bg-accent-cyan/10',
                day.getDay() === 0 || day.getDay() === 6 ? 'text-muted-foreground' : ''
              )}
            >
              <span className={cn(
                'text-sm font-medium',
                isToday && 'text-accent-cyan'
              )}>
                {formatDayNumber(day)}
              </span>
              
              {/* Event count indicator */}
              {dayEvents.length > 0 && isCurrentMonth && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                  {dayEvents.length <= 3 ? (
                    dayEvents.map((event, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          'w-1 h-1 rounded-full',
                          event.isCancelled ? 'bg-muted-foreground/50' :
                          event.color === 'cyan' ? 'bg-accent-cyan' :
                          event.color === 'yellow' ? 'bg-accent-yellow' :
                          event.color === 'green' ? 'bg-accent-green' :
                          event.color === 'pink' ? 'bg-accent-pink' :
                          'bg-accent-purple'
                        )}
                      />
                    ))
                  ) : (
                    <span className="text-[8px] text-muted-foreground font-medium">
                      {dayEvents.length}
                    </span>
                  )}
                </div>
              )}
              
              {/* Change indicator */}
              {hasChanges && isCurrentMonth && (
                <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-accent-pink" />
              )}
            </motion.button>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-border text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-accent-cyan" />
          <span>{t('schedule.lessons')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-accent-pink" />
          <span>{t('schedule.events')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-accent-pink animate-pulse" />
          <span>{t('schedule.hasChanges')}</span>
        </div>
      </div>
    </motion.div>
  );
};
