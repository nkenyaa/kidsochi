import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { ScheduleEventCard } from './ScheduleEventCard';
import { getWeekDays, formatDayShort, formatDayNumber, isSameDay } from './ScheduleViews';
import type { ScheduleEvent } from '@/data/schedule-mock';
import { getEventsForDay } from '@/data/schedule-mock';

interface WeekViewProps {
  events: ScheduleEvent[];
  currentDate: Date;
  onEventClick: (event: ScheduleEvent) => void;
  onDayClick?: (date: Date) => void;
}

export const WeekView: React.FC<WeekViewProps> = ({
  events,
  currentDate,
  onEventClick,
  onDayClick,
}) => {
  const { t } = useTranslation();
  const weekDays = getWeekDays(currentDate);
  const today = new Date();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      {/* Week grid */}
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, index) => {
          const dayEvents = getEventsForDay(events, day);
          const isToday = isSameDay(day, today);
          const isSelected = isSameDay(day, currentDate);
          const hasChanges = dayEvents.some(e => e.isChanged || e.isSubstitution || e.isCancelled);
          
          return (
            <motion.button
              key={day.toISOString()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => onDayClick?.(day)}
              className={cn(
                'flex flex-col items-center p-2 rounded-xl transition-all relative',
                'hover:bg-muted/50',
                isToday && 'bg-accent-cyan/10',
                isSelected && 'ring-2 ring-accent-cyan',
                day.getDay() === 0 || day.getDay() === 6 ? 'text-muted-foreground' : ''
              )}
            >
              <span className="text-xs text-muted-foreground capitalize">
                {formatDayShort(day)}
              </span>
              <span className={cn(
                'text-lg font-semibold mt-0.5',
                isToday && 'text-accent-cyan'
              )}>
                {formatDayNumber(day)}
              </span>
              
              {/* Event indicators */}
              <div className="flex gap-1 mt-1">
                {dayEvents.slice(0, 3).map((event, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      event.isCancelled ? 'bg-muted-foreground/50' :
                      event.color === 'cyan' ? 'bg-accent-cyan' :
                      event.color === 'yellow' ? 'bg-accent-yellow' :
                      event.color === 'green' ? 'bg-accent-green' :
                      event.color === 'pink' ? 'bg-accent-pink' :
                      'bg-accent-purple'
                    )}
                  />
                ))}
                {dayEvents.length > 3 && (
                  <span className="text-[10px] text-muted-foreground">+{dayEvents.length - 3}</span>
                )}
              </div>
              
              {/* Change indicator */}
              {hasChanges && (
                <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent-pink" />
              )}
            </motion.button>
          );
        })}
      </div>
      
      {/* Selected day events */}
      <div className="space-y-3">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          {t('schedule.lessonsForDay')}
        </h3>
        
        {getEventsForDay(events, currentDate).length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            {t('schedule.noLessonsShort')}
          </p>
        ) : (
          <div className="space-y-2">
            {getEventsForDay(events, currentDate).map((event) => (
              <ScheduleEventCard
                key={event.id}
                event={event}
                variant="default"
                onClick={onEventClick}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
