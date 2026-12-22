import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  Clock,
  Edit3,
  Eye,
  MapPin,
  MoreHorizontal,
  PartyPopper,
  Repeat,
  Trash2,
} from 'lucide-react';
import type { EventItem } from '../types/event';
import { CATEGORY_MAP, COLOR_MAP, RECURRENCE_LABELS } from '../utils/constants';
import {
  formatShortCountdown,
  formatUzDateDot,
  getCountdown,
  getTaskProgress,
  toDateInputValue,
} from '../utils/dateUtils';
import { EventImage } from './EventImage';

interface EventCardProps {
  event: EventItem;
  now: Date;
  isHighlighted?: boolean;
  onOpen: (id: string) => void;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
  onOpenGreeting: (event: EventItem) => void;
}

export function EventCard({
  event,
  now,
  isHighlighted = false,
  onOpen,
  onEdit,
  onDelete,
  onOpenGreeting,
}: EventCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const cat = CATEGORY_MAP[event.category];
  const color = COLOR_MAP[event.color] ?? COLOR_MAP.violet;
  const countdown = getCountdown(event, now);
  const progress = getTaskProgress(event);
  const nextDateStr = toDateInputValue(countdown.targetDate);
  const countdownText = formatShortCountdown(countdown);

  return (
    <article
      className={`group relative flex flex-col rounded-[22px] overflow-hidden border transition-all duration-200 hover:-translate-y-1 cursor-pointer
        bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5 hover:shadow-xl hover:shadow-violet-500/15 hover:border-violet-400/60
        dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30 dark:hover:border-violet-400/45 dark:hover:shadow-violet-900/35
        ${isHighlighted ? 'animate-card-pop ring-2 ring-violet-500/70' : ''}`}
      onClick={() => onOpen(event.id)}
    >
      {/* Cover Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <EventImage
          src={event.image}
          alt={event.title}
          color={event.color}
          category={event.category}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120D28]/80 via-[#120D28]/15 to-transparent"
        />

        {/* Context menu trigger */}
        <div
          ref={menuRef}
          className="absolute top-3 right-3 z-20"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Tadbir amallari"
            className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-1.5 w-40 rounded-xl p-1.5 border shadow-xl animate-modal-panel
                bg-white border-violet-200 text-[#171230]
                dark:bg-[#211844] dark:border-white/15 dark:text-white"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpen(event.id);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg hover:bg-violet-500/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-violet-500 dark:text-violet-300" />
                Ochish
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(event);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg hover:bg-violet-500/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-sky-500 dark:text-sky-300" />
                Tahrirlash
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(event);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                O‘chirish
              </button>
            </div>
          )}
        </div>

        {/* Category quiet text on scrim */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs font-medium text-white/95">
          <span className="inline-flex items-center gap-1.5 drop-shadow">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: cat.dotColor }}
              aria-hidden="true"
            />
            {cat.label}
          </span>
          {event.recurrence !== 'none' && (
            <span className="inline-flex items-center gap-1 text-[11px] text-white/85 drop-shadow">
              <Repeat className="w-3 h-3" />
              {RECURRENCE_LABELS[event.recurrence]}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4">
        <h3 className="text-[17px] font-bold tracking-tight text-[#171230] dark:text-white line-clamp-1 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
          {event.title}
        </h3>

        <div className="mt-2.5 space-y-1.5 text-xs text-[#59507A] dark:text-violet-100/70">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-3.5 h-3.5 shrink-0 text-violet-500 dark:text-violet-300" />
            <span className="font-mono tabular-nums">
              {formatUzDateDot(nextDateStr)} · {event.time}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-pink-500 dark:text-pink-300" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        {/* Mini prep progress bar when tasks exist */}
        {progress.total > 0 && (
          <div className="mt-3.5">
            <div className="flex items-center justify-between text-[11px] mb-1 text-[#685F89] dark:text-violet-200/65">
              <span>Tayyorgarlik</span>
              <span className="font-mono tabular-nums font-semibold">
                {progress.done}/{progress.total} · {progress.percent}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-violet-100 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-sky-400 transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
        )}

        {/* Bottom Countdown Bar */}
        <div className="mt-auto pt-4">
          {countdown.isToday ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenGreeting(event);
              }}
              className="w-full py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-violet-500 hover:brightness-110 transition-all cursor-pointer active:scale-95 shadow-md shadow-emerald-500/20"
            >
              <PartyPopper className="w-3.5 h-3.5" />
              {countdown.totalMs > 0
                ? `Bugun · ${countdownText}`
                : 'Bugun! Tabrikni ochish'}
            </button>
          ) : countdown.isPast ? (
            <div className="w-full py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-medium bg-slate-100 text-slate-500 dark:bg-white/6 dark:text-violet-200/55">
              <Clock className="w-3.5 h-3.5" />
              O‘tib ketgan
            </div>
          ) : (
            <div
              className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold font-mono tabular-nums ${color.barBg}`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{countdownText}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
