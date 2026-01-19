import React, { useState, useMemo } from 'react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { useTranslation } from '@/i18n';
import { mockBranches } from '@/data/mock';
import { generateTeacherSchedule, type ScheduleEvent } from '@/data/schedule-mock';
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

const TeacherSchedule = () => {
  const { t } = useTranslation();
  
  // View state
  const [currentView, setCurrentView] = useState<ViewType>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  
  // Filter state
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  
  // Generate mock teacher schedule
  const events = useMemo(() => generateTeacherSchedule('teacher-1'), []);
  
  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      if (selectedGroupId !== 'all' && event.groupId !== selectedGroupId) return false;
      if (selectedBranchId !== 'all' && event.branchId !== selectedBranchId) return false;
      return true;
    });
  }, [events, selectedGroupId, selectedBranchId]);
  
  const hasActiveFilters = selectedGroupId !== 'all' || selectedBranchId !== 'all';
  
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
          variant="teacher"
          selectedGroupId={selectedGroupId}
          onGroupChange={setSelectedGroupId}
          branches={mockBranches}
          selectedBranchId={selectedBranchId}
          onBranchChange={setSelectedBranchId}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setSelectedGroupId('all');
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
        showContactTeacher={false}
      />
      
      <GlassBottomNav variant="teacher" />
    </div>
  );
};

export default TeacherSchedule;
