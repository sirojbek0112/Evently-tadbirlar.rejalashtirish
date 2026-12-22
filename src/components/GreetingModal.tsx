import { CalendarDays, Cake, MapPin, PartyPopper, Plane, Users, X } from 'lucide-react';
import type { EventCategory, EventItem } from '../types/event';
import { CATEGORY_MAP } from '../utils/constants';
import { formatUzDateDot, toDateInputValue } from '../utils/dateUtils';
import { ConfettiCanvas } from './ConfettiCanvas';

interface GreetingModalProps {
  event: EventItem | null;
  enableConfetti: boolean;
  onClose: () => void;
  onOpenEvent: (eventId: string) => void;
}

function GreetingIcon({ category }: { category: EventCategory }) {
  const cls = 'w-10 h-10 text-white';
  switch (category) {
    case 'tugilgan_kun':
      return <Cake className={cls} strokeWidth={2} />;
    case 'sayohat':
      return <Plane className={cls} strokeWidth={2} />;
    case 'uchrashuv':
      return <Users className={cls} strokeWidth={2} />;
    default:
      return <PartyPopper className={cls} strokeWidth={2} />;
  }
}

export function GreetingModal({
  event,
  enableConfetti,
  onClose,
  onOpenEvent,
}: GreetingModalProps) {
  if (!event) return null;

  const meta = CATEGORY_MAP[event.category];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080514]/80 backdrop-blur-md animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative overflow-hidden w-full max-w-md rounded-[30px] border p-8 text-center shadow-2xl animate-modal-panel
          bg-white border-violet-200 text-[#171230]
          dark:bg-gradient-to-br dark:from-[#26164F] dark:via-[#191138] dark:to-[#121D3D] dark:border-pink-400/35 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <ConfettiCanvas active={enableConfetti} count={36} />

        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-xl flex items-center justify-center text-[#554C75] dark:text-violet-200/75 hover:bg-violet-500/10 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-fuchsia-500 via-violet-600 to-sky-500 flex items-center justify-center shadow-2xl shadow-fuchsia-500/40 mb-5 animate-card-pop">
            <GreetingIcon category={event.category} />
          </div>

          <p className="text-xs font-semibold tracking-wide text-fuchsia-600 dark:text-pink-300">
            Bugungi maxsus kun
          </p>

          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            {meta.greetingHeading}
          </h2>

          <p className="mt-2 text-base font-bold evently-gradient-text">
            {event.title}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[#544A78] dark:text-violet-100/80">
            {meta.greetingMessage}
          </p>

          <div className="mt-5 w-full rounded-2xl p-3.5 border flex flex-col gap-1.5 text-xs
            bg-violet-50/70 border-violet-200/80 text-[#3F3664]
            dark:bg-white/6 dark:border-white/12 dark:text-violet-100/85"
          >
            <div className="flex items-center justify-center gap-2 font-mono tabular-nums">
              <CalendarDays className="w-3.5 h-3.5 text-violet-500 dark:text-violet-300" />
              {formatUzDateDot(toDateInputValue(new Date()))} · {event.time}
            </div>
            <div className="flex items-center justify-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-pink-500 dark:text-pink-300" />
              {event.location}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEvent(event.id);
              }}
              className="flex-1 py-3 rounded-2xl text-xs font-semibold border cursor-pointer transition-colors
                border-violet-300 text-violet-700 hover:bg-violet-50
                dark:border-white/20 dark:text-white dark:hover:bg-white/10"
            >
              Tayyorgarlik
            </button>
            <button
              type="button"
              onClick={onClose}
              className="evently-gradient-btn flex-1 py-3 rounded-2xl text-sm font-semibold text-white cursor-pointer active:scale-95 transition-all"
            >
              Rahmat!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
