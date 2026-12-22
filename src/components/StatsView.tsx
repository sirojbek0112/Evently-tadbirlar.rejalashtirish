import { useMemo } from 'react';
import { CalendarCheck2, CalendarClock, CheckCircle2, Repeat } from 'lucide-react';
import type { EventItem } from '../types/event';
import { CATEGORIES } from '../utils/constants';
import { formatShortCountdown, getCountdown } from '../utils/dateUtils';
import { CircularProgress } from './CircularProgress';

interface StatsViewProps {
  events: EventItem[];
  now: Date;
  onOpenEvent: (eventId: string) => void;
}

export function StatsView({ events, now, onOpenEvent }: StatsViewProps) {
  const stats = useMemo(() => {
    let upcoming = 0;
    let past = 0;
    let recurring = 0;
    let totalTasks = 0;
    let doneTasks = 0;

    const categoryCounts: Record<string, number> = {};
    CATEGORIES.forEach((c) => {
      categoryCounts[c.key] = 0;
    });

    const upcomingList: { event: EventItem; ms: number; label: string }[] = [];

    for (const ev of events) {
      const cd = getCountdown(ev, now);
      if (cd.isPast && !cd.isToday) {
        past += 1;
      } else {
        upcoming += 1;
        upcomingList.push({
          event: ev,
          ms: Math.max(0, cd.totalMs),
          label: formatShortCountdown(cd),
        });
      }
      if (ev.recurrence !== 'none') recurring += 1;
      categoryCounts[ev.category] = (categoryCounts[ev.category] || 0) + 1;
      totalTasks += ev.tasks.length;
      doneTasks += ev.tasks.filter((t) => t.done).length;
    }

    upcomingList.sort((a, b) => a.ms - b.ms);

    const taskPercent =
      totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

    return {
      total: events.length,
      upcoming,
      past,
      recurring,
      totalTasks,
      doneTasks,
      taskPercent,
      categoryCounts,
      upcomingList: upcomingList.slice(0, 5),
    };
  }, [events, now]);

  const metricCards = [
    {
      label: 'Jami tadbirlar',
      value: stats.total,
      icon: CalendarCheck2,
      color: 'from-violet-500 to-purple-600',
    },
    {
      label: 'Yaqinlashayotgan',
      value: stats.upcoming,
      icon: CalendarClock,
      color: 'from-sky-500 to-indigo-600',
    },
    {
      label: 'Takrorlanuvchi',
      value: stats.recurring,
      icon: Repeat,
      color: 'from-fuchsia-500 to-pink-600',
    },
    {
      label: 'Bajarilgan vazifalar',
      value: `${stats.doneTasks}/${stats.totalTasks}`,
      icon: CheckCircle2,
      color: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="space-y-6 animate-modal-panel">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#171230] dark:text-white">
          Statistika
        </h2>
        <p className="mt-1 text-sm text-[#645B85] dark:text-violet-200/65">
          Rejalashtirilgan tadbirlaringiz va tayyorgarlik darajangiz bo‘yicha haqiqiy ko‘rsatkichlar.
        </p>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-[22px] p-5 border
                bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
                dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.color} text-white flex items-center justify-center shadow-md mb-4`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#171230] dark:text-white">
                {m.value}
              </div>
              <div className="mt-1 text-xs font-medium text-[#645B85] dark:text-violet-200/65">
                {m.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Breakdown row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category distribution */}
        <section
          className="lg:col-span-7 rounded-[24px] p-6 border
            bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
            dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
        >
          <h3 className="text-base font-bold text-[#171230] dark:text-white mb-5">
            Kategoriyalar bo‘yicha taqsimot
          </h3>
          <div className="space-y-4">
            {CATEGORIES.map((cat) => {
              const count = stats.categoryCounts[cat.key] || 0;
              const pct = stats.total === 0 ? 0 : Math.round((count / stats.total) * 100);
              return (
                <div key={cat.key}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#281F4F] dark:text-violet-100">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: cat.dotColor }}
                      />
                      {cat.label}
                    </span>
                    <span className="font-mono tabular-nums text-[#645B85] dark:text-violet-200/70">
                      {count} ta · {pct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-violet-100 dark:bg-white/8 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: cat.dotColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Overall Task Readiness */}
        <section
          className="lg:col-span-5 rounded-[24px] p-6 border flex flex-col items-center justify-center text-center
            bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
            dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
        >
          <h3 className="text-base font-bold text-[#171230] dark:text-white mb-5">
            Umumiy tayyorgarlik darajasi
          </h3>
          <CircularProgress percent={stats.taskPercent} size={140} strokeWidth={12} />
          <p className="mt-5 text-sm font-semibold text-[#171230] dark:text-white font-mono tabular-nums">
            {stats.doneTasks} / {stats.totalTasks} vazifa bajarildi
          </p>
          <p className="mt-1 text-xs text-[#645B85] dark:text-violet-200/65 max-w-xs">
            O‘tib ketgan tadbirlar soni: {stats.past} ta. Yaqinlashayotgan tadbirlar: {stats.upcoming} ta.
          </p>
        </section>
      </div>

      {/* Nearest Upcoming */}
      <section
        className="rounded-[24px] p-6 border
          bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
          dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
      >
        <h3 className="text-base font-bold text-[#171230] dark:text-white mb-4">
          Eng yaqin tadbirlar
        </h3>
        {stats.upcomingList.length === 0 ? (
          <p className="text-sm text-[#645B85] dark:text-violet-200/65">
            Hozircha yaqinlashayotgan tadbirlar yo‘q.
          </p>
        ) : (
          <div className="divide-y divide-violet-200/60 dark:divide-white/8">
            {stats.upcomingList.map(({ event, label }) => (
              <button
                key={event.id}
                type="button"
                onClick={() => onOpenEvent(event.id)}
                className="w-full py-3 flex items-center justify-between gap-4 text-left hover:px-2 rounded-xl hover:bg-violet-500/6 dark:hover:bg-white/4 transition-all cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#171230] dark:text-white truncate">
                    {event.title}
                  </div>
                  <div className="text-xs text-[#645B85] dark:text-violet-200/65 truncate">
                    {event.location}
                  </div>
                </div>
                <span className="text-xs font-mono tabular-nums font-semibold text-violet-600 dark:text-violet-300 whitespace-nowrap shrink-0">
                  {label}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
