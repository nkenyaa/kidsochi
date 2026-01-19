import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Clock, MapPin, User, Package, FileText, AlertCircle, 
  RefreshCw, MessageCircle, Calendar 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import type { ScheduleEvent } from '@/data/schedule-mock';
import { getEventColorClasses, formatTimeRange } from '@/data/schedule-mock';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ScheduleEventDetailsProps {
  event: ScheduleEvent | null;
  isOpen: boolean;
  onClose: () => void;
  showContactTeacher?: boolean;
}

export const ScheduleEventDetails: React.FC<ScheduleEventDetailsProps> = ({
  event,
  isOpen,
  onClose,
  showContactTeacher = true,
}) => {
  const { t } = useTranslation();
  
  if (!event) return null;
  
  const colors = getEventColorClasses(event.color, event.isCancelled);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          
          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-hidden rounded-t-3xl glass-strong"
          >
            {/* Handle */}
            <div className="flex justify-center py-3">
              <div className="w-12 h-1.5 rounded-full bg-muted-foreground/30" />
            </div>
            
            {/* Header */}
            <div className="px-6 pb-4 border-b border-border">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className={cn('w-3 h-3 rounded-full', colors.dot)} />
                    <h2 className={cn('text-xl font-bold', event.isCancelled && 'line-through text-muted-foreground')}>
                      {event.title}
                    </h2>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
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
                </div>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="rounded-full"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
            
            {/* Content */}
            <div className="px-6 py-4 overflow-y-auto max-h-[60vh] space-y-4">
              {/* Date & Time */}
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
                <div className="w-12 h-12 rounded-xl bg-accent-cyan/20 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-accent-cyan" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('schedule.dateTime')}</p>
                  <p className="font-semibold capitalize">
                    {format(new Date(event.startTime), "d MMMM, EEEE", { locale: ru })}
                  </p>
                  <p className="text-sm">
                    {formatTimeRange(new Date(event.startTime), new Date(event.endTime))}
                  </p>
                </div>
              </div>
              
              {/* Location */}
              {event.room && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
                  <div className="w-12 h-12 rounded-xl bg-accent-green/20 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-accent-green" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t('schedule.location')}</p>
                    <p className="font-semibold">{event.room}</p>
                  </div>
                </div>
              )}
              
              {/* Teacher */}
              {event.teacherName && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
                  <div className="w-12 h-12 rounded-xl bg-accent-purple/20 flex items-center justify-center">
                    <User className="w-6 h-6 text-accent-purple" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">{t('schedule.teacher')}</p>
                    <p className="font-semibold">{event.teacherName}</p>
                  </div>
                  {showContactTeacher && !event.isCancelled && (
                    <Button variant="outline" size="sm" className="rounded-xl">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {t('schedule.contactTeacher')}
                    </Button>
                  )}
                </div>
              )}
              
              {/* Description */}
              {event.description && (
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{t('schedule.description')}</p>
                  </div>
                  <p>{event.description}</p>
                </div>
              )}
              
              {/* Notes */}
              {event.notes && !event.isCancelled && (
                <div className="p-4 rounded-xl bg-accent-yellow/10 border border-accent-yellow/20">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-accent-yellow" />
                    <p className="text-sm font-medium text-accent-yellow">{t('schedule.notes')}</p>
                  </div>
                  <p className="text-sm">{event.notes}</p>
                </div>
              )}
              
              {/* Bring Items */}
              {event.bringItems && event.bringItems.length > 0 && !event.isCancelled && (
                <div className="p-4 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-4 h-4 text-accent-cyan" />
                    <p className="text-sm font-medium text-accent-cyan">{t('schedule.bringItems')}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {event.bringItems.map((item, idx) => (
                      <Chip key={idx} variant="cyan" size="sm">{item}</Chip>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Change Details */}
              {(event.isChanged || event.isSubstitution) && event.originalData && !event.isCancelled && (
                <div className="p-4 rounded-xl bg-accent-pink/10 border border-accent-pink/20">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-accent-pink" />
                    <p className="text-sm font-medium text-accent-pink">{t('schedule.changeDetails')}</p>
                  </div>
                  <p className="text-sm mb-2">{event.changeReason}</p>
                  
                  <div className="space-y-1 text-sm">
                    {event.originalData.room && (
                      <p>
                        <span className="text-muted-foreground">{t('schedule.wasRoom')}:</span>{' '}
                        <span className="line-through">{event.originalData.room}</span>
                        {' → '}
                        <span className="font-medium">{event.room}</span>
                      </p>
                    )}
                    {event.originalData.teacherName && (
                      <p>
                        <span className="text-muted-foreground">{t('schedule.wasTeacher')}:</span>{' '}
                        <span className="line-through">{event.originalData.teacherName}</span>
                        {' → '}
                        <span className="font-medium">{event.teacherName}</span>
                      </p>
                    )}
                    {event.originalData.startTime && (
                      <p>
                        <span className="text-muted-foreground">{t('schedule.wasTime')}:</span>{' '}
                        <span className="line-through">
                          {formatTimeRange(
                            new Date(event.originalData.startTime),
                            new Date(event.originalData.endTime || event.endTime)
                          )}
                        </span>
                        {' → '}
                        <span className="font-medium">
                          {formatTimeRange(new Date(event.startTime), new Date(event.endTime))}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              )}
              
              {/* Cancellation reason */}
              {event.isCancelled && event.changeReason && (
                <div className="p-4 rounded-xl bg-muted/80 border border-muted-foreground/20">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-muted-foreground" />
                    <p className="text-sm font-medium text-muted-foreground">{t('schedule.cancellationReason')}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.changeReason}</p>
                </div>
              )}
            </div>
            
            {/* Safe area padding */}
            <div className="h-8 safe-bottom" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
