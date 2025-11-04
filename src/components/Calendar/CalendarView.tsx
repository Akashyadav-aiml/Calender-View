import React, { useState, useCallback } from 'react';
import { CalendarViewProps, CalendarEvent } from './CalendarView.types';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import { EventModal } from './EventModal';
import { Button } from '@/components/primitives/Button';
import { useCalendar } from '@/hooks/useCalendar';
import { useEventManager } from '@/hooks/useEventManager';
import { getMonthName, getYear, formatDate } from '@/utils/date.utils';
import clsx from 'clsx';

export const CalendarView: React.FC<CalendarViewProps> = ({
  events: initialEvents,
  onEventAdd,
  onEventUpdate,
  onEventDelete,
  initialView = 'month',
  initialDate,
}) => {
  const {
    currentDate,
    view,
    selectedDate,
    goNext,
    goPrevious,
    goToToday,
    toggleView,
    setSelectedDate,
  } = useCalendar(initialDate, initialView);

  const { events, addEvent, updateEvent, deleteEvent, selectedEvent, selectEvent, clearSelection } =
    useEventManager({
      initialEvents,
      onEventAdd,
      onEventUpdate,
      onEventDelete,
    });

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    initialDate?: Date;
  }>({
    isOpen: false,
    mode: 'create',
  });

  const handleDateClick = useCallback(
    (date: Date, time?: { hours: number; minutes: number }) => {
      const clickedDate = new Date(date);
      if (time) {
        clickedDate.setHours(time.hours, time.minutes, 0, 0);
      }
      
      setSelectedDate(date);
      setModalState({
        isOpen: true,
        mode: 'create',
        initialDate: clickedDate,
      });
    },
    [setSelectedDate]
  );

  const handleEventClick = useCallback(
    (event: CalendarEvent) => {
      selectEvent(event);
      setModalState({
        isOpen: true,
        mode: 'edit',
      });
    },
    [selectEvent]
  );

  const handleModalClose = useCallback(() => {
    setModalState({ isOpen: false, mode: 'create' });
    clearSelection();
  }, [clearSelection]);

  const handleEventSave = useCallback(
    (event: CalendarEvent) => {
      if (modalState.mode === 'edit' && selectedEvent) {
        updateEvent(event.id, event);
      } else {
        addEvent(event);
      }
    },
    [modalState.mode, selectedEvent, addEvent, updateEvent]
  );

  const handleEventDelete = useCallback(
    (id: string) => {
      deleteEvent(id);
    },
    [deleteEvent]
  );

  return (
    <div className="w-full">
      {/* Calendar Header */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white rounded-2xl shadow-xl p-6 border border-maroon-100 transform-3d animate-slide-down">
        <div className="flex items-center gap-4">
          <h2 className="text-3xl font-extrabold text-gradient-maroon animate-float">
            {getMonthName(currentDate)} {getYear(currentDate)}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={goPrevious}
              aria-label="Previous month"
              className="hover:bg-maroon-100 hover:scale-110 transition-all duration-300 hover:rotate-12"
            >
              <svg
                className="w-5 h-5 text-maroon-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={goNext}
              aria-label="Next month"
              className="hover:bg-maroon-100 hover:scale-110 transition-all duration-300 hover:-rotate-12"
            >
              <svg
                className="w-5 h-5 text-maroon-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Button>
          </div>
        </div>

        <div className="flex gap-3">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={goToToday}
            className="hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg"
          >
            Today
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleView}
            aria-label={`Switch to ${view === 'month' ? 'week' : 'month'} view`}
            className="hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg"
          >
            {view === 'month' ? '📅 Week View' : '📆 Month View'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              setModalState({
                isOpen: true,
                mode: 'create',
                initialDate: new Date(),
              })
            }
            className="hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl animate-glow"
          >
            ✨ Add Event
          </Button>
        </div>
      </div>

      {/* Calendar View */}
      {view === 'month' ? (
        <MonthView
          currentDate={currentDate}
          events={events}
          selectedDate={selectedDate}
          onDateClick={handleDateClick}
          onEventClick={handleEventClick}
        />
      ) : (
        <WeekView
          currentDate={currentDate}
          events={events}
          onDateClick={handleDateClick}
          onEventClick={handleEventClick}
        />
      )}

      {/* Event Modal */}
      <EventModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        event={selectedEvent ?? undefined}
        initialDate={modalState.initialDate}
        onClose={handleModalClose}
        onSave={handleEventSave}
        onDelete={handleEventDelete}
      />
    </div>
  );
};
