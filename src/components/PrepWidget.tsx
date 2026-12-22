import { useState, type FormEvent } from 'react';
import { Check, Plus } from 'lucide-react';
import type { EventItem } from '../types/event';
import { getTaskProgress } from '../utils/dateUtils';
import { CircularProgress } from './CircularProgress';

interface PrepWidgetProps {
  event: EventItem | null;
  onToggleTask: (eventId: string, taskId: string) => void;
  onAddTask: (eventId: string, text: string) => void;
  onOpenEvent: (eventId: string) => void;
}

export function PrepWidget({
  event,
  onToggleTask,
  onAddTask,
  onOpenEvent,
}: PrepWidgetProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  if (!event) {
    return (
      <section
        className="rounded-[24px] p-5 border
          bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
          dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
      >
        <h3 className="text-base font-bold text-[#171230] dark:text-white">
          Tayyorlanish jarayoni
        </h3>
        <p className="mt-2 text-xs text-[#645B85] dark:text-violet-200/65 leading-relaxed">
          Yaqinlashayotgan tadbir yaratilganda, vazifalar ro‘yxati shu yerda ko‘rinadi.
        </p>
      </section>
    );
  }

  const progress = getTaskProgress(event);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onAddTask(event.id, cleaned);
    setDraft('');
    setAdding(false);
  };

  return (
    <section
      className="rounded-[24px] p-5 border
        bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
        dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
    >
      <div className="flex flex-col gap-0.5 mb-4">
        <h3 className="text-base font-bold text-[#171230] dark:text-white">
          Tayyorlanish jarayoni
        </h3>
        <button
          type="button"
          onClick={() => onOpenEvent(event.id)}
          className="text-left text-xs font-medium text-violet-600 dark:text-violet-300 hover:underline truncate cursor-pointer"
        >
          {event.title}
        </button>
      </div>

      <div className="flex items-center gap-4 mb-5">
        <CircularProgress percent={progress.percent} size={96} strokeWidth={9} />
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#171230] dark:text-white font-mono tabular-nums">
            {progress.done} / {progress.total} vazifa
          </div>
          <p className="mt-1 text-xs text-[#645B85] dark:text-violet-200/65">
            {progress.total === 0
              ? 'Birinchi vazifani qo‘shing'
              : progress.percent === 100
              ? 'Hammasi tayyor!'
              : `${progress.total - progress.done} ta vazifa qoldi`}
          </p>
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-2 max-h-52 overflow-y-auto pr-0.5">
        {event.tasks.slice(0, 5).map((task) => (
          <button
            key={task.id}
            type="button"
            onClick={() => onToggleTask(event.id, task.id)}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer
              hover:bg-violet-500/8 dark:hover:bg-white/6"
          >
            <span
              className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-all ${
                task.done
                  ? 'bg-gradient-to-br from-violet-500 to-sky-500 border-transparent text-white shadow-sm'
                  : 'border-violet-300 dark:border-white/25 bg-transparent'
              }`}
            >
              {task.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </span>
            <span
              className={`text-xs flex-1 truncate ${
                task.done
                  ? 'line-through text-[#8980A8] dark:text-violet-200/45'
                  : 'text-[#281F4F] dark:text-violet-100/90 font-medium'
              }`}
            >
              {task.text}
            </span>
          </button>
        ))}
        {event.tasks.length > 5 && (
          <button
            type="button"
            onClick={() => onOpenEvent(event.id)}
            className="text-xs font-medium text-violet-600 dark:text-violet-300 hover:underline px-2.5 cursor-pointer"
          >
            + yana {event.tasks.length - 5} ta vazifa...
          </button>
        )}
      </div>

      {/* Add Task */}
      <div className="mt-4">
        {adding ? (
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Yangi vazifa nomi..."
              autoFocus
              className="flex-1 min-w-0 px-3 py-2 rounded-xl text-xs border
                bg-violet-50/70 border-violet-200 text-[#171230] placeholder:text-[#8980A8]
                dark:bg-[#110C26] dark:border-white/15 dark:text-white dark:placeholder:text-violet-200/40"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors cursor-pointer shrink-0 active:scale-95"
            >
              Qo‘shish
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer active:scale-95
              bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100
              dark:bg-white/6 dark:text-violet-100 dark:border-white/10 dark:hover:bg-white/12"
          >
            <Plus className="w-3.5 h-3.5" />
            Vazifa qo‘shish
          </button>
        )}
      </div>
    </section>
  );
}
