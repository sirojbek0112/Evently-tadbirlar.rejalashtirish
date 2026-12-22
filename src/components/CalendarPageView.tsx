import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, Plus, Repeat } from 'lucide-react';
import type { EventItem } from '../types/event';
import {
  CATEGORY_MAP,
  RECURRENCE_LABELS,
  UZ_MONTHS,
  UZ_WEEKDAYS_FULL,
  UZ_WEEKDAYS_SHORT,
} from '../utils/constants';
import {
  buildMonthGrid,
  buildWeekDates,
  formatUzDateLong,
  isEventOnDay,
  isSameCalendarDay,
  toDateInputValue,
} from '../utils/dateUtils';

interface CalendarPageViewProps {
  events: EventItem[];
  now: Date;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onOpenEvent: (eventId: string) => void;
  onCreateOnDate: (dateStr: string) => void;
}

export function CalendarPageView({
  events,
  now,
  selectedDate,
  onSelectDate,
  onOpenEvent,
  onCreateOnDate,
}: CalendarPageViewProps) {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [cursor, setCursor] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate())
  );

  const days = useMemo(() => {
    return viewMode === 'month'
      ? buildMonthGrid(cursor.getFullYear(), cursor.getMonth())
      : buildWeekDates(cursor);
  }, [viewMode, cursor]);

  const selectedDayEvents = useMemo(() => {
    return events
      .filter((e) => isEventOnDay(e, selectedDate))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [events, selectedDate]);

  const handlePrev = () => {
    setCursor((prev) =>
      viewMode === 'month'
        ? new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
        : new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7)
    );
  };

  const handleNext = () => {
    setCursor((prev) =>
      viewMode === 'month'
        ? new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
        : new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7)
    );
  };

  const handleJumpToday = () => {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    setCursor(today);
    onSelectDate(today);
  };

  const headerTitle =
    viewMode === 'month'
      ? `${UZ_MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
      : (() => {
          const first = days[0];
          const last = days[6];
          if (first.getMonth() === last.getMonth()) {
            return `${first.getDate()}–${last.getDate()} ${UZ_MONTHS[first.getMonth()]} ${first.getFullYear()}`;
          }
          return `${first.getDate()} ${UZ_MONTHS[first.getMonth()]} – ${last.getDate()} ${UZ_MONTHS[last.getMonth()]}`;
        })();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-modal-panel">
      {/* Main Calendar Grid */}
      <section
        className="xl:col-span-8 rounded-[26px] p-5 sm:p-6 border
          bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
          dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171230] dark:text-white">
              {headerTitle}
            </h2>
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors
                bg-violet-100 text-violet-700 hover:bg-violet-200
                dark:bg-white/8 dark:text-violet-200 dark:hover:bg-white/15"
            >
              Bugun
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center p-1 rounded-xl bg-violet-100/80 dark:bg-white/8 border border-violet-200/60 dark:border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('month')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'month'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-[#554C75] dark:text-violet-200/70'
                }`}
              >
                Oylik
              </button>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'week'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-[#554C75] dark:text-violet-200/70'
                }`}
              >
                Haftalik
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Oldingi davr"
                className="w-9 h-9 rounded-xl flex items-center justify-center border border-violet-200 dark:border-white/10 hover:bg-violet-500/10 dark:hover:bg-white/10 cursor-pointer active:scale-90"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Keyingi davr"
                className="w-9 h-9 rounded-xl flex items-center justify-center border border-violet-200 dark:border-white/10 hover:bg-violet-500/10 dark:hover:bg-white/10 cursor-pointer active:scale-90"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center">
          {(viewMode === 'month' ? UZ_WEEKDAYS_SHORT : UZ_WEEKDAYS_FULL).map((label, idx) => (
            <div
              key={label}
              className="text-[11px] sm:text-xs font-semibold text-[#776E99] dark:text-violet-200/60 py-1 truncate"
            >
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{UZ_WEEKDAYS_SHORT[idx]}</span>
            </div>
          ))}
        </div>

        {/* Calendar cells */}
        {viewMode === 'month' ? (
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {days.map((day) => {
              const isCurrentMonth = day.getMonth() === cursor.getMonth();
              const isToday = isSameCalendarDay(day, now);
              const isSelected = isSameCalendarDay(day, selectedDate);
              const dayEvents = events.filter((e) => isEventOnDay(e, day));

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => onSelectDate(day)}
                  className={`min-h-[68px] sm:min-h-[88px] rounded-2xl p-1.5 sm:p-2 flex flex-col items-start text-left border transition-all cursor-pointer active:scale-[0.98]
                    ${
                      isSelected
                        ? 'bg-violet-500/12 border-violet-500 dark:bg-violet-500/20 dark:border-violet-400'
                        : isCurrentMonth
                        ? 'bg-violet-50/40 border-violet-100 hover:border-violet-300 dark:bg-white/[0.03] dark:border-white/8 dark:hover:border-violet-400/40'
                        : 'bg-transparent border-transparent opacity-45 hover:opacity-75'
                    }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full text-xs font-mono tabular-nums font-semibold ${
                      isToday
                        ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-500/40'
                        : 'text-[#1F1740] dark:text-violet-100'
                    }`}
                  >
                    {day.getDate()}
                  </span>

                  <div className="mt-1.5 w-full space-y-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-md truncate
                          bg-violet-500/12 text-[#241B46] dark:bg-white/10 dark:text-white"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_MAP[ev.category].dotColor }}
                        />
                        <span className="truncate hidden sm:inline">{ev.title}</span>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-[10px] font-semibold text-violet-600 dark:text-violet-300 pl-1">
                        +{dayEvents.length - 2}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5">
            {days.map((day) => {
              const isToday = isSameCalendarDay(day, now);
              const isSelected = isSameCalendarDay(day, selectedDate);
              const dayEvents = events
                .filter((e) => isEventOnDay(e, day))
                .sort((a, b) => a.time.localeCompare(b.time));

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => onSelectDate(day)}
                  className={`min-h-[120px] sm:min-h-[260px] rounded-2xl p-2.5 border transition-all cursor-pointer
                    ${
                      isSelected
                        ? 'bg-violet-500/12 border-violet-500 dark:bg-violet-500/18 dark:border-violet-400'
                        : 'bg-violet-50/40 border-violet-100 hover:border-violet-300 dark:bg-white/[0.03] dark:border-white/8 dark:hover:border-violet-400/35'
                    }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#6B628C] dark:text-violet-200/65 sm:hidden">
                      {UZ_WEEKDAYS_FULL[(day.getDay() + 6) % 7]}
                    </span>
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-mono tabular-nums font-bold ${
                        isToday
                          ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-500/40'
                          : 'text-[#1F1740] dark:text-white'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenEvent(ev.id);
                        }}
                        className="w-full text-left p-2 rounded-xl border transition-all cursor-pointer
                          bg-white border-violet-200 hover:border-violet-400
                          dark:bg-[#231B45] dark:border-white/10 dark:hover:border-violet-400/50"
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-violet-600 dark:text-violet-300">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: CATEGORY_MAP[ev.category].dotColor }}
                          />
                          {ev.time}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-[#171230] dark:text-white line-clamp-2">
                          {ev.title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Selected Day Agenda Panel */}
      <aside
        className="xl:col-span-4 rounded-[26px] p-5 sm:p-6 border flex flex-col
          bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
          dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
      >
        <div className="mb-5">
          <p className="text-xs font-semibold text-violet-600 dark:text-violet-300">
            Tanlangan kun
          </p>
          <h3 className="text-xl font-bold text-[#171230] dark:text-white mt-0.5">
            {formatUzDateLong(selectedDate)}
          </h3>
          {isSameCalendarDay(selectedDate, now) && (
            <p className="text-xs text-emerald-600 dark:text-emerald-300 font-medium mt-1">
              Bugun
            </p>
          )}
        </div>

        <div className="flex-1 space-y-3">
          {selectedDayEvents.length === 0 ? (
            <div className="py-10 text-center rounded-2xl border border-dashed border-violet-200 dark:border-white/12 px-4">
              <p className="text-sm font-medium text-[#544A78] dark:text-violet-100/75">
                Bu kunda tadbir rejalashtirilmagan
              </p>
              <p className="text-xs text-[#7F76A1] dark:text-violet-200/50 mt-1">
                Yangi tadbir qo‘shib, sanani belgilab qo‘ying.
              </p>
            </div>
          ) : (
            selectedDayEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onOpenEvent(ev.id)}
                className="w-full text-left p-4 rounded-2xl border transition-all cursor-pointer group
                  bg-violet-50/55 border-violet-200/80 hover:border-violet-400 hover:-translate-y-0.5
                  dark:bg-white/[0.04] dark:border-white/10 dark:hover:border-violet-400/50"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#645B85] dark:text-violet-200/65 mb-1">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: CATEGORY_MAP[ev.category].dotColor }}
                    />
                    {CATEGORY_MAP[ev.category].label}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3 h-3" />
                    {ev.time}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#171230] dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                  {ev.title}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#645B85] dark:text-violet-200/65">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 shrink-0 text-pink-500 dark:text-pink-300" />
                    {ev.location}
                  </span>
                  {ev.recurrence !== 'none' && (
                    <span className="inline-flex items-center gap-1 text-[11px] shrink-0 text-violet-600 dark:text-violet-300">
                      <Repeat className="w-3 h-3" />
                      {RECURRENCE_LABELS[ev.recurrence]}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>

        <button
          type="button"
          onClick={() => onCreateOnDate(toDateInputValue(selectedDate))}
          className="mt-5 evently-gradient-btn w-full py-3 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          Shu kunga tadbir qo‘shish
        </button>
      </aside>
    </div>
  );
}
