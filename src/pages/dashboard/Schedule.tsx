import React, { useState, useMemo } from 'react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { useWeekSchedule, useMonthSchedule, useTodaySchedule } from '@/hooks/useSchedule';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ViewSwitcher,
  DateNavigation,
  DayView,
  WeekView,
  MonthView,
  ScheduleFilters,
  ScheduleEventDetails,
  type ViewType,
} from '@/components/schedule';
import type { ScheduleEvent as ServiceScheduleEvent } from '@/services/schedule';
import type { ScheduleEvent as MockScheduleEvent } from '@/data/schedule-mock';

// Adapter function to convert service event to mock event format for components
const adaptEventForUI = (event: ServiceScheduleEvent): MockScheduleEvent => ({
  id: event.id,
  title: event.title,
  description: event.description || '',
  startTime: event.startTime,
  endTime: event.endTime,
  location: event.location || '',
  type: event.eventType as any,
  groupId: event.groupId || '',
  subject: event.title, // Using title as subject for now
  teacherName: '', // Will be populated from join in future
  teacherId: event.createdBy || '',
  room: event.location || '',
  branchId: '', // Will be populated from group in future
  color: 'cyan', // Default color
});

const Schedule = () => {
  const { t } = useTranslation();
  const { selectedChild } = useAuth();
  
  // View state
  const [currentView, setCurrentView] = useState<ViewType>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<MockScheduleEvent | null>(null);
  
  // Filter state
  const [selectedChildId, setSelectedChildId] = useState<string>('all');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  
  // Get group ID from selected child
  const groupId = selectedChild?.groupId || null;
  
  // Fetch schedule based on view
  const { data: weekEvents = [], isLoading: weekLoading } = useWeekSchedule(groupId, currentDate);
  const { data: monthEvents = [], isLoading: monthLoading } = useMonthSchedule(groupId, currentDate);
  const { data: todayEvents = [], isLoading: todayLoading } = useTodaySchedule(groupId);
  
  // Select events based on view and adapt for UI
  const events = useMemo(() => {
    let rawEvents: ServiceScheduleEvent[];
    switch (currentView) {
      case 'day':
        rawEvents = todayEvents;
        break;
      case 'week':
        rawEvents = weekEvents;
        break;
      case 'month':
        rawEvents = monthEvents;
        break;
      default:
        rawEvents = weekEvents;
    }
    return rawEvents.map(adaptEventForUI);
  }, [currentView, todayEvents, weekEvents, monthEvents]);
  
  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      if (selectedBranchId !== 'all' && event.branchId !== selectedBranchId) return false;
      return true;
    });
  }, [events, selectedBranchId]);
  
  const isLoading = currentView === 'day' ? todayLoading : currentView === 'week' ? weekLoading : monthLoading;
  const hasActiveFilters = selectedChildId !== 'all' || selectedBranchId !== 'all';
  
  const handleDayClick = (date: Date) => {
    setCurrentDate(date);
    if (currentView === 'month') {
      setCurrentView('week');
    }
  };
  
  const handleEventClick = (event: MockScheduleEvent) => {
    setSelectedEvent(event);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40">
        <div className="px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-xl font-bold">{t('nav.schedule')}</h1>
            <ViewSwitcher currentView={currentView} onViewChange={setCurrentView} />
          </div>
          <DateNavigation
            currentDate={currentDate}
            currentView={currentView}
            onDateChange={setCurrentDate}
            onToday={() => setCurrentDate(new Date())}
          />
        </div>
      </header>
      
      {/* Main content */}
      <main className="p-4 space-y-4">
        {/* Filters */}
        <ScheduleFilters
          variant="parent"
          children={[]}
          selectedChildId={selectedChildId}
          onChildChange={setSelectedChildId}
          branches={[]}
          selectedBranchId={selectedBranchId}
          onBranchChange={setSelectedBranchId}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setSelectedChildId('all');
            setSelectedBranchId('all');
          }}
        />
        
        {/* Loading state */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <>
            {/* Views */}
            {currentView === 'day' && (
              <DayView
                events={filteredEvents}
                currentDate={currentDate}
                onEventClick={handleEventClick}
              />
            )}
            
            {currentView === 'week' && (
              <WeekView
                events={filteredEvents}
                currentDate={currentDate}
                onEventClick={handleEventClick}
                onDayClick={handleDayClick}
              />
            )}
            
            {currentView === 'month' && (
              <MonthView
                events={filteredEvents}
                currentDate={currentDate}
                onDayClick={handleDayClick}
              />
            )}
          </>
        )}
      </main>
      
      {/* Event details sheet */}
      <ScheduleEventDetails
        event={selectedEvent}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
      
      <GlassBottomNav />
    </div>
  );
};

export default Schedule;
