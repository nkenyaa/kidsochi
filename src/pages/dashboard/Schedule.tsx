import React, { useState, useMemo } from 'react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { useTranslation } from '@/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { mockBranches, mockChildren } from '@/data/mock';
import { generateWeekSchedule, type ScheduleEvent } from '@/data/schedule-mock';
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

const Schedule = () => {
  const { t } = useTranslation();
  const { selectedChild } = useAuth();
  
  // View state
  const [currentView, setCurrentView] = useState<ViewType>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  
  // Filter state
  const [selectedChildId, setSelectedChildId] = useState<string>('all');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  
  // Generate mock schedule
  const events = useMemo(() => generateWeekSchedule('group-3'), []);
  
  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      if (selectedBranchId !== 'all' && event.branchId !== selectedBranchId) return false;
      return true;
    });
  }, [events, selectedBranchId]);
  
  const hasActiveFilters = selectedChildId !== 'all' || selectedBranchId !== 'all';
  
  const handleDayClick = (date: Date) => {
    setCurrentDate(date);
    if (currentView === 'month') {
      setCurrentView('week');
    }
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
          children={mockChildren}
          selectedChildId={selectedChildId}
          onChildChange={setSelectedChildId}
          branches={mockBranches}
          selectedBranchId={selectedBranchId}
          onBranchChange={setSelectedBranchId}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setSelectedChildId('all');
            setSelectedBranchId('all');
          }}
        />
        
        {/* Views */}
        {currentView === 'day' && (
          <DayView
            events={filteredEvents}
            currentDate={currentDate}
            onEventClick={setSelectedEvent}
          />
        )}
        
        {currentView === 'week' && (
          <WeekView
            events={filteredEvents}
            currentDate={currentDate}
            onEventClick={setSelectedEvent}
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
