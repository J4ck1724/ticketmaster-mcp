'use client';

import { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Trash2, ExternalLink, Clock } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { useAppStore } from '@/store';
import { EmptyState } from '@/components';
import { formatCurrency } from '@/lib/utils';
import { CalendarEvent } from '@/types';

export default function CalendarPage() {
  const { calendarEvents, removeFromCalendar } = useAppStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get events for a specific date
  const getEventsForDate = (date: Date): CalendarEvent[] => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return calendarEvents.filter(e => e.date === dateStr);
  };

  // Get all events for selected date
  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  // Days with events for highlighting
  const daysWithEvents = useMemo(() => {
    const set = new Set<string>();
    calendarEvents.forEach(e => set.add(e.date));
    return set;
  }, [calendarEvents]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get start day offset
  const startDayOffset = monthStart.getDay();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <CalendarIcon className="w-8 h-8 text-[var(--secondary)]" />
          Event Calendar
        </h1>
        <p className="text-[var(--muted)]">
          View and manage your upcoming events in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 p-6 bg-[var(--card)] border border-[var(--border)] rounded-2xl">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-2 rounded-lg hover:bg-[var(--card-hover)] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-2 rounded-lg hover:bg-[var(--card-hover)] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Week Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-sm font-medium text-[var(--muted)] py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for start offset */}
            {Array.from({ length: startDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}

            {/* Day cells */}
            {days.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const hasEvents = daysWithEvents.has(dateStr);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              const eventCount = getEventsForDate(day).length;

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(day)}
                  className={`aspect-square p-1 rounded-xl transition-all relative ${
                    isSelected
                      ? 'bg-[var(--primary)] text-white'
                      : isToday
                      ? 'bg-[var(--card-hover)] ring-2 ring-[var(--primary)]'
                      : 'hover:bg-[var(--card-hover)]'
                  }`}
                >
                  <span className={`text-sm ${!isSameMonth(day, currentMonth) && 'text-[var(--muted)]'}`}>
                    {format(day, 'd')}
                  </span>
                  {hasEvents && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {eventCount <= 3 ? (
                        Array.from({ length: eventCount }).map((_, i) => (
                          <div
                            key={i}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-white' : 'bg-[var(--primary)]'
                            }`}
                          />
                        ))
                      ) : (
                        <span className={`text-xs ${isSelected ? 'text-white' : 'text-[var(--primary)]'}`}>
                          {eventCount}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Events */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold">
            {selectedDate
              ? format(selectedDate, 'EEEE, MMMM d')
              : 'Select a date'}
          </h2>

          {!selectedDate ? (
            <div className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl text-center">
              <CalendarIcon className="w-12 h-12 text-[var(--muted)] mx-auto mb-3" />
              <p className="text-[var(--muted)]">
                Click on a date to see events
              </p>
            </div>
          ) : selectedDateEvents.length === 0 ? (
            <div className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl text-center">
              <p className="text-[var(--muted)]">No events on this date</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDateEvents.map((event) => (
                <div
                  key={event.id}
                  className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{event.title}</h3>
                      {event.time && (
                        <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" />
                          {event.time}
                        </p>
                      )}
                      {event.venue && (
                        <p className="text-sm text-[var(--muted)] mt-1">
                          {event.venue}
                        </p>
                      )}
                      {event.price && (
                        <p className="text-sm text-[var(--success)] mt-2">
                          {formatCurrency(event.price.min)} - {formatCurrency(event.price.max)}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-1">
                      {event.url && (
                        <a
                          href={event.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg hover:bg-[var(--primary)]/20 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => removeFromCalendar(event.id)}
                        className="p-2 rounded-lg hover:bg-[var(--accent)]/20 text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Upcoming Events Summary */}
          <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <h3 className="font-semibold mb-3">Upcoming Events</h3>
            <div className="text-sm text-[var(--muted)]">
              <p>Total events: {calendarEvents.length}</p>
              <p>This month: {calendarEvents.filter(e => {
                const eventDate = new Date(e.date);
                return isSameMonth(eventDate, currentMonth);
              }).length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* All Events List */}
      {calendarEvents.length === 0 && (
        <EmptyState
          icon={CalendarIcon}
          title="No events in your calendar"
          description="Add events from the discover page to keep track of your upcoming events."
          action={{
            label: 'Browse Events',
            onClick: () => window.location.href = '/discover',
          }}
        />
      )}
    </div>
  );
}
