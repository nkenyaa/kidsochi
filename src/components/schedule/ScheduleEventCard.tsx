import React from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, User, AlertCircle, RefreshCw, Package, ChevronRight } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import type { ScheduleEvent } from '@/data/schedule-mock';
import { getEventColorClasses, formatTimeRange } from '@/data/schedule-mock';

interface ScheduleEventCardProps {
  event: ScheduleEvent;
  variant?: 'default' | 'compact' | 'timeline';
  onClick?: (event: ScheduleEvent) => void;
  showGroup?: boolean;
}

export const ScheduleEventCard: React.FC<ScheduleEventCardProps> = ({
  event,
  variant = 'default',
  onClick,
  showGroup = false,
}) => {
  const { t } = useTranslation();
  const colors = getEventColorClasses(event.color, event.isCancelled);
  
  const handleClick = () => {
    if (onClick) onClick(event);
  };

  // Compact variant for week/month view
  if (variant === 'compact') {
    return (
      <motion.button
        onClick={handleClick}
        whileTap={{ scale: 0.98 }}
        className={cn(
          'w-full text-left p-2 rounded-lg border transition-all',
          colors.bg,
          colors.border,
          'hover:shadow-md',
          event.isCancelled && 'opacity-60'
        )}
      >
        <div className="flex items-center gap-2">
          <div className={cn('w-2 h-2 rounded-full flex-shrink-0', colors.dot)} />
          <span className={cn('text-xs font-medium truncate', colors.text)}>
            {event.title}
          </span>
          {(event.isChanged || event.isSubstitution) && !event.isCancelled && (
            <span className="flex-shrink-0">
              <AlertCircle className="w-3 h-3 text-accent-pink" />
            </span>
          )}
        </div>
        <p className="text-[10px] text-muted-foreground mt-0.5 pl-4">
          {formatTimeRange(new Date(event.startTime), new Date(event.endTime))}
        </p>
      </motion.button>
    );
  }

  // Timeline variant for day view
  if (variant === 'timeline') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex gap-4"
      >
        {/* Time column */}
        <div className="w-16 flex-shrink-0 text-right">
          <p className="text-sm font-semibold">
            {new Date(event.startTime).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="text-xs text-muted-foreground">
            {new Date(event.endTime).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        
        {/* Timeline line */}
        <div className="relative flex flex-col items-center">
          <div className={cn('w-3 h-3 rounded-full z-10', colors.dot)} />
          <div className="w-0.5 flex-1 bg-border -mt-1" />
        </div>
        
        {/* Event card */}
        <motion.button
          onClick={handleClick}
          whileTap={{ scale: 0.98 }}
          className={cn(
            'flex-1 text-left p-4 rounded-xl border mb-4 transition-all',
            colors.bg,
            colors.border,
            'hover:shadow-lg',
            event.isCancelled && 'opacity-60'
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={cn('font-semibold', colors.text)}>
                  {event.title}
                </h3>
                {event.isCancelled && (
                  <Chip variant="muted" size="sm">{t('schedule.cancelled')}</Chip>
                )}
                {event.isChanged && !event.isCancelled && (
                  <Chip variant="pink" size="sm" icon={<AlertCircle className="w-3 h-3" />}>
                    {t('schedule.changed')}
                  </Chip>
                )}
                {event.isSubstitution && !event.isCancelled && (
                  <Chip variant="yellow" size="sm" icon={<RefreshCw className="w-3 h-3" />}>
                    {t('schedule.substitution')}
                  </Chip>
                )}
              </div>
              
              {event.description && (
                <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
              )}
              
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                {event.room && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {event.room}
                  </span>
                )}
                {event.teacherName && (
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {event.teacherName}
                  </span>
                )}
                {showGroup && event.groupId && (
                  <Chip variant="cyan" size="sm">{event.groupId}</Chip>
                )}
              </div>
              
              {/* Change diff */}
              {event.isChanged && event.originalData && !event.isCancelled && (
                <div className="mt-2 p-2 rounded-lg bg-accent-pink/10 border border-accent-pink/20">
                  <p className="text-xs text-accent-pink font-medium">{event.changeReason}</p>
                  {event.originalData.room && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('schedule.wasRoom')}: <span className="line-through">{event.originalData.room}</span>
                    </p>
                  )}
                  {event.originalData.teacherName && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('schedule.wasTeacher')}: <span className="line-through">{event.originalData.teacherName}</span>
                    </p>
                  )}
                  {event.originalData.startTime && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('schedule.wasTime')}: <span className="line-through">
                        {formatTimeRange(
                          new Date(event.originalData.startTime),
                          new Date(event.originalData.endTime || event.endTime)
                        )}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>
            
            <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          </div>
        </motion.button>
      </motion.div>
    );
  }

  // Default full card variant
  return (
    <GlassCard
      className={cn(
        'p-4 border cursor-pointer transition-all hover:shadow-lg',
        colors.bg,
        colors.border,
        event.isCancelled && 'opacity-60'
      )}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className={cn('w-2 h-2 rounded-full', colors.dot)} />
            <h3 className={cn('font-semibold', colors.text)}>{event.title}</h3>
            {event.isCancelled && (
              <Chip variant="muted" size="sm">{t('schedule.cancelled')}</Chip>
            )}
            {event.isChanged && !event.isCancelled && (
              <Chip variant="pink" size="sm" icon={<AlertCircle className="w-3 h-3" />}>
                {t('schedule.changed')}
              </Chip>
            )}
            {event.isSubstitution && !event.isCancelled && (
              <Chip variant="yellow" size="sm" icon={<RefreshCw className="w-3 h-3" />}>
                {t('schedule.substitution')}
              </Chip>
            )}
          </div>
          
          <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatTimeRange(new Date(event.startTime), new Date(event.endTime))}
            </span>
            {event.room && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {event.room}
              </span>
            )}
          </div>
          
          {event.teacherName && (
            <p className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              {event.teacherName}
            </p>
          )}
          
          {event.bringItems && event.bringItems.length > 0 && !event.isCancelled && (
            <div className="flex items-center gap-2 mt-2">
              <Package className="w-4 h-4 text-accent-yellow" />
              <div className="flex flex-wrap gap-1">
                {event.bringItems.map((item, idx) => (
                  <Chip key={idx} variant="yellow" size="sm">{item}</Chip>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
      </div>
    </GlassCard>
  );
};
