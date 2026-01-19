import React from 'react';
import { motion } from 'framer-motion';
import { CalendarOff } from 'lucide-react';
import { ScheduleEventCard } from './ScheduleEventCard';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import type { ScheduleEvent } from '@/data/schedule-mock';
import { getEventsForDay } from '@/data/schedule-mock';

interface DayViewProps {
  events: ScheduleEvent[];
  currentDate: Date;
  onEventClick: (event: ScheduleEvent) => void;
}

export const DayView: React.FC<DayViewProps> = ({
  events,
  currentDate,
  onEventClick,
}) => {
  const { t } = useTranslation();
  const dayEvents = getEventsForDay(events, currentDate);
  
  const now = new Date();
  const isToday = 
    currentDate.getFullYear() === now.getFullYear() &&
    currentDate.getMonth() === now.getMonth() &&
    currentDate.getDate() === now.getDate();

  // Time slots from 8:00 to 18:00
  const timeSlots = Array.from({ length: 11 }, (_, i) => i + 8);

  if (dayEvents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <CalendarOff className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg mb-1">{t('schedule.noLessons')}</h3>
        <p className="text-sm text-muted-foreground">{t('schedule.noLessonsDescription')}</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-0"
    >
      {/* Timeline view */}
      <div className="relative">
        {dayEvents.map((event, index) => (
          <ScheduleEventCard
            key={event.id}
            event={event}
            variant="timeline"
            onClick={onEventClick}
          />
        ))}
        
        {/* Current time indicator */}
        {isToday && (
          <CurrentTimeIndicator />
        )}
      </div>
    </motion.div>
  );
};

const CurrentTimeIndicator: React.FC = () => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  
  // Only show between 8:00 and 18:00
  if (hours < 8 || hours >= 18) return null;

  return (
    <div 
      className="absolute left-20 right-0 flex items-center pointer-events-none z-10"
      style={{ top: `${((hours - 8) * 60 + minutes) / 600 * 100}%` }}
    >
      <div className="w-3 h-3 rounded-full bg-accent-pink border-2 border-background shadow-lg" />
      <div className="flex-1 h-0.5 bg-accent-pink/50" />
    </div>
  );
};
