import { AlertTriangle } from 'lucide-react';
import type { EventItem } from '../types/event';

interface ConfirmDeleteModalProps {
  event: EventItem | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export function ConfirmDeleteModal({
  event,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!event) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080514]/75 backdrop-blur-md animate-modal-backdrop"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm rounded-[26px] border p-6 shadow-2xl animate-modal-panel
          bg-white border-violet-200 text-[#171230]
          dark:bg-[#1B1538] dark:border-white/15 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold">Tadbirni o‘chirish</h3>
        <p className="mt-2 text-sm text-[#5B527B] dark:text-violet-100/75 leading-relaxed">
          <span className="font-semibold text-[#171230] dark:text-white">
            “{event.title}”
          </span>{' '}
          tadbirini va unga bog‘liq barcha vazifalarni o‘chirmoqchimisiz?
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors
              bg-violet-100/80 text-[#342A5B] hover:bg-violet-200/70
              dark:bg-white/8 dark:text-violet-100 dark:hover:bg-white/15"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            onClick={() => onConfirm(event.id)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors cursor-pointer active:scale-95"
          >
            Ha, o‘chirish
          </button>
        </div>
      </div>
    </div>
  );
}
