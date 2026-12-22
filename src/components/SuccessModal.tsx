import { Check, PartyPopper } from 'lucide-react';
import type { EventItem } from '../types/event';
import { ConfettiCanvas } from './ConfettiCanvas';

interface SuccessModalProps {
  event: EventItem | null;
  enableConfetti: boolean;
  onClose: () => void;
  onOpenEvent: (eventId: string) => void;
}

export function SuccessModal({
  event,
  enableConfetti,
  onClose,
  onOpenEvent,
}: SuccessModalProps) {
  if (!event) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080514]/75 backdrop-blur-md animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative overflow-hidden w-full max-w-sm rounded-[28px] border p-8 text-center shadow-2xl animate-modal-panel
          bg-white border-violet-200 text-[#171230]
          dark:bg-gradient-to-b dark:from-[#211847] dark:to-[#130E2A] dark:border-violet-400/30 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <ConfettiCanvas active={enableConfetti} count={32} />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-xl shadow-emerald-500/40 mb-6 animate-card-pop">
            <Check className="w-10 h-10 text-white" strokeWidth={3} />
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight leading-snug">
            Tadbir muvaffaqiyatli yaratildi!
          </h2>

          <p className="mt-2.5 text-sm text-[#5E5580] dark:text-violet-100/75">
            <span className="font-semibold text-[#171230] dark:text-white">
              {event.title}
            </span>{' '}
            endi rejangizda. Bu muhim kunni hech qachon unutmaysiz.
          </p>

          <div className="mt-6 w-14 h-14 rounded-2xl bg-violet-500/12 dark:bg-white/8 flex items-center justify-center text-fuchsia-500 dark:text-amber-300">
            <PartyPopper className="w-7 h-7" />
          </div>

          <div className="mt-7 flex flex-col w-full gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="evently-gradient-btn w-full py-3 rounded-2xl text-sm font-semibold text-white cursor-pointer active:scale-95 transition-all"
            >
              Ajoyib!
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEvent(event.id);
              }}
              className="w-full py-2.5 rounded-2xl text-xs font-semibold text-violet-600 dark:text-violet-300 hover:bg-violet-500/10 transition-colors cursor-pointer"
            >
              Tadbir sahifasini ochish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
