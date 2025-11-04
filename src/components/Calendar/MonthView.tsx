import React, { useMemo } from 'react';
import { MonthViewProps } from './CalendarView.types';
import { CalendarCell } from './CalendarCell';
import { getCalendarGrid, isSameDayUtil, isCurrentMonth } from '@/utils/date.utils';
import { getEventsForDate } from '@/utils/event.utils';

export const MonthView: React.FC<MonthViewProps> = ({
  currentDate,
  events,
  selectedDate,
  onDateClick,
  onEventClick,
}) => {
  const calendarGrid = useMemo(() => getCalendarGrid(currentDate), [currentDate]);
  const today = useMemo(() => new Date(), []);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden transform-3d animate-scale-in border border-maroon-100">
      {/* Week day headers */}
      <div className="grid grid-cols-7 bg-gradient-maroon border-b-2 border-maroon-700">
        {weekDays.map((day) => (
          <div
            key={day}
            className="py-4 text-center text-sm font-bold text-white uppercase tracking-wider hover:bg-maroon-800 transition-colors"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 bg-gradient-to-br from-white via-maroon-50/30 to-burgundy-50/30">
        {calendarGrid.map((date, index) => {
          const dateEvents = getEventsForDate(events, date);
          const isToday = isSameDayUtil(date, today);
          const isSelected = selectedDate ? isSameDayUtil(date, selectedDate) : false;
          const isInCurrentMonth = isCurrentMonth(date, currentDate);

          return (
            <CalendarCell
              key={`${date.toISOString()}-${index}`}
              date={date}
              events={dateEvents}
              isToday={isToday}
              isSelected={isSelected}
              isCurrentMonth={isInCurrentMonth}
              onClick={onDateClick}
              onEventClick={onEventClick}
            />
          );
        })}
      </div>
    </div>
  );
};
