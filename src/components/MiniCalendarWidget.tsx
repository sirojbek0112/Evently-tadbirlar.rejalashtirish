import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EventItem } from '../types/event';
import { CATEGORY_MAP, UZ_MONTHS, UZ_WEEKDAYS_SHORT } from '../utils/constants';
import {
  buildMonthGrid,
  buildWeekDates,
  isEventOnDay,
  isSameCalendarDay,
} from '../utils/dateUtils';

interface MiniCalendarWidgetProps {
  events: EventItem[];
  now: Date;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onOpenFullCalendar: () => void;
}

export function MiniCalendarWidget({
  events,
  now,
  selectedDate,
  onSelectDate,
  onOpenFullCalendar,
}: MiniCalendarWidgetProps) {
  const [mode, setMode] = useState<'month' | 'week'>('month');
  const [cursor, setCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), now.getDate()));

  const days = useMemo(() => {
    return mode === 'month'
      ? buildMonthGrid(cursor.getFullYear(), cursor.getMonth())
      : buildWeekDates(cursor);
  }, [mode, cursor]);

  const handlePrev = () => {
    setCursor((prev) =>
      mode === 'month'
        ? new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
        : new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7)
    );
  };

  const handleNext = () => {
    setCursor((prev) =>
      mode === 'month'
        ? new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
        : new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7)
    );
  };

  const headerLabel = `${UZ_MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;

  return (
    <section
      className="rounded-[24px] p-5 border transition-colors
        bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
        dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={onOpenFullCalendar}
          className="text-base font-bold text-[#171230] dark:text-white hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer"
        >
          Kalendar
        </button>

        <div className="inline-flex items-center p-0.5 rounded-xl bg-violet-100/80 dark:bg-white/8 border border-violet-200/60 dark:border-white/10">
          <button
            type="button"
            onClick={() => setMode('month')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap ${
              mode === 'month'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-[#554C75] dark:text-violet-200/70 hover:text-[#171230] dark:hover:text-white'
            }`}
          >
            Oy
          </button>
          <button
            type="button"
            onClick={() => setMode('week')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap ${
              mode === 'week'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-[#554C75] dark:text-violet-200/70 hover:text-[#171230] dark:hover:text-white'
            }`}
          >
            Hafta
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Oldingi"
          className="w-8 h-8 rounded-xl flex items-center justify-center text-[#554C75] dark:text-violet-200/80 hover:bg-violet-500/10 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-90"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-semibold text-[#171230] dark:text-white">
          {headerLabel}
        </span>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Keyingi"
          className="w-8 h-8 rounded-xl flex items-center justify-center text-[#554C75] dark:text-violet-200/80 hover:bg-violet-500/10 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-90"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 gap-1 mb-2 text-center">
        {UZ_WEEKDAYS_SHORT.map((wd) => (
          <div
            key={wd}
            className="text-[11px] font-semibold text-[#776E99] dark:text-violet-200/55 py-1"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const isCurrentMonth =
            mode === 'week' || day.getMonth() === cursor.getMonth();
          const isToday = isSameCalendarDay(day, now);
          const isSelected = isSameCalendarDay(day, selectedDate);
          const dayEvents = events.filter((e) => isEventOnDay(e, day));

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              title={
                dayEvents.length > 0
                  ? dayEvents.map((e) => e.title).join(', ')
                  : undefined
              }
              className={`relative h-9 rounded-xl flex flex-col items-center justify-center text-xs font-mono tabular-nums transition-all cursor-pointer active:scale-90
                ${
                  isToday
                    ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white font-bold shadow-md shadow-violet-500/40'
                    : isSelected
                    ? 'bg-violet-500/18 text-violet-700 dark:bg-violet-500/25 dark:text-white font-bold ring-1 ring-violet-400/60'
                    : isCurrentMonth
                    ? 'text-[#281F4F] dark:text-violet-100/90 hover:bg-violet-500/10 dark:hover:bg-white/10'
                    : 'text-[#A098BC] dark:text-violet-200/30 hover:bg-violet-500/5'
                }`}
            >
              <span>{day.getDate()}</span>
              {dayEvents.length > 0 && (
                <span className="flex items-center gap-0.5 mt-0.5">
                  {dayEvents.slice(0, 3).map((ev) => (
                    <span
                      key={ev.id}
                      className="w-1 h-1 rounded-full"
                      style={{
                        backgroundColor: isToday
                          ? '#FFFFFF'
                          : CATEGORY_MAP[ev.category].dotColor,
                      }}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
