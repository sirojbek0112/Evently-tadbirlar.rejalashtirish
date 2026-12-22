import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Edit3,
  MapPin,
  PartyPopper,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-react';
import type { EventItem } from '../types/event';
import { CATEGORY_MAP, RECURRENCE_LABELS } from '../utils/constants';
import {
  formatUzDateDot,
  getCountdown,
  getTaskProgress,
  toDateInputValue,
} from '../utils/dateUtils';
import { TickNumber } from './CountdownDigits';
import { EventImage } from './EventImage';

interface EventDetailViewProps {
  event: EventItem;
  now: Date;
  onBack: () => void;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
  onToggleTask: (eventId: string, taskId: string) => void;
  onAddTask: (eventId: string, text: string) => void;
  onDeleteTask: (eventId: string, taskId: string) => void;
  onOpenGreeting: (event: EventItem) => void;
}

export function EventDetailView({
  event,
  now,
  onBack,
  onEdit,
  onDelete,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onOpenGreeting,
}: EventDetailViewProps) {
  const [newTask, setNewTask] = useState('');
  const cat = CATEGORY_MAP[event.category];
  const countdown = getCountdown(event, now);
  const progress = getTaskProgress(event);
  const nextDateStr = toDateInputValue(countdown.targetDate);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newTask.trim();
    if (!cleaned) return;
    onAddTask(event.id, cleaned);
    setNewTask('');
  };

  return (
    <div className="space-y-6 animate-modal-panel">
      {/* Immersive Hero Event Card */}
      <section
        className="relative overflow-hidden rounded-[28px] border shadow-2xl
          bg-[#140E2E] border-violet-300/40 dark:border-violet-400/20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px]">
          {/* Left media */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full">
            <EventImage
              src={event.image}
              alt={event.title}
              color={event.color}
              category={event.category}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#140E2E] via-transparent to-black/30 lg:bg-gradient-to-r lg:from-transparent lg:via-[#140E2E]/20 lg:to-[#140E2E]"
            />

            <button
              type="button"
              onClick={onBack}
              className="absolute top-5 left-5 z-10 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-black/45 hover:bg-black/65 backdrop-blur-md transition-all cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
              Orqaga
            </button>
          </div>

          {/* Right main details + countdown */}
          <div className="lg:col-span-7 relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col justify-between text-white">
            <div>
              {/* Top actions row */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/95 px-3 py-1.5 rounded-full bg-white/10 border border-white/15">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: cat.dotColor }}
                    aria-hidden="true"
                  />
                  {cat.label}
                  {event.recurrence !== 'none' && (
                    <>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <Repeat className="w-3 h-3" />
                      {RECURRENCE_LABELS[event.recurrence]}
                    </>
                  )}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(event)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/18 border border-white/15 transition-colors cursor-pointer active:scale-95"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Tahrirlash
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(event)}
                    aria-label="Tadbirni o‘chirish"
                    className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 text-rose-200 transition-colors cursor-pointer active:scale-95"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {event.title}
              </h1>

              {event.description && (
                <p className="mt-2.5 text-sm sm:text-base text-violet-100/80 max-w-xl">
                  {event.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-violet-100/85">
                <span className="inline-flex items-center gap-2 font-mono tabular-nums">
                  <CalendarDays className="w-4 h-4 text-violet-300" />
                  {formatUzDateDot(nextDateStr)} · {event.time}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-pink-300" />
                  {event.location}
                </span>
              </div>
            </div>

            {/* 4-unit Countdown Grid */}
            <div className="mt-8">
              {countdown.isPast && !countdown.isToday ? (
                <div className="rounded-2xl px-5 py-4 bg-white/8 border border-white/12 text-sm text-violet-200/80">
                  Bu tadbir {formatUzDateDot(event.date)} sanasida bo‘lib o‘tgan.
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg">
                  {[
                    { label: 'Kun', value: countdown.days },
                    { label: 'Soat', value: countdown.hours },
                    { label: 'Daqiqa', value: countdown.minutes },
                    { label: 'Soniya', value: countdown.seconds },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-2xl py-3.5 px-2 text-center bg-gradient-to-b from-white/12 to-white/5 border border-white/12 backdrop-blur-sm"
                    >
                      <div className="text-2xl sm:text-4xl font-bold text-white leading-none">
                        <TickNumber value={unit.value} />
                      </div>
                      <div className="mt-2 text-[11px] font-medium text-violet-200/75">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Special greeting trigger */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenGreeting(event)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                    countdown.isToday
                      ? 'evently-gradient-btn text-white'
                      : 'bg-white/10 hover:bg-white/18 border border-white/15 text-violet-100'
                  }`}
                >
                  <PartyPopper className="w-4 h-4" />
                  {countdown.isToday
                    ? 'Bugun! Tabrik oynasini ochish'
                    : 'Tabrik oynasini ko‘rish'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lower details: notes + full checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          className="lg:col-span-5 rounded-[24px] p-6 border
            bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
            dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
        >
          <h2 className="text-lg font-bold text-[#171230] dark:text-white mb-3">
            Tadbir haqida
          </h2>
          <p className="text-sm leading-relaxed text-[#4F4670] dark:text-violet-100/80 whitespace-pre-line">
            {event.description || 'Bu tadbir uchun tavsif kiritilmagan.'}
          </p>

          {event.notes && (
            <div className="mt-5 pt-4 border-t border-violet-200/70 dark:border-white/10">
              <h3 className="text-xs font-semibold text-violet-600 dark:text-violet-300 mb-1.5">
                Shaxsiy izoh
              </h3>
              <p className="text-sm leading-relaxed text-[#554C75] dark:text-violet-100/75 whitespace-pre-line">
                {event.notes}
              </p>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-violet-200/70 dark:border-white/10 grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="block text-[#7A719C] dark:text-violet-200/55">
                Boshlanish sanasi
              </span>
              <span className="mt-1 block font-mono font-semibold text-[#171230] dark:text-white">
                {formatUzDateDot(event.date)} · {event.time}
              </span>
            </div>
            <div>
              <span className="block text-[#7A719C] dark:text-violet-200/55">
                Takrorlanish
              </span>
              <span className="mt-1 block font-semibold text-[#171230] dark:text-white">
                {RECURRENCE_LABELS[event.recurrence]}
              </span>
            </div>
          </div>
        </section>

        <section
          className="lg:col-span-7 rounded-[24px] p-6 border
            bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
            dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
        >
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-lg font-bold text-[#171230] dark:text-white">
              Tayyorlanish vazifalari
            </h2>
            <span className="text-sm font-mono tabular-nums font-bold text-violet-600 dark:text-violet-300">
              {progress.percent}%
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-violet-100 dark:bg-white/10 overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-sky-400 transition-all duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>

          {event.tasks.length === 0 ? (
            <p className="text-sm text-[#6C638D] dark:text-violet-200/60 py-6 text-center">
              Hozircha vazifa qo‘shilmagan. Tayyorgarlikni boshlash uchun quyidan vazifa yarating.
            </p>
          ) : (
            <ul className="space-y-2 mb-5">
              {event.tasks.map((task) => (
                <li
                  key={task.id}
                  className="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-colors
                    bg-violet-50/55 border-violet-100 hover:border-violet-300
                    dark:bg-white/4 dark:border-white/8 dark:hover:border-violet-400/35"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(event.id, task.id)}
                    aria-label={task.done ? 'Bajarilmagan deb belgilash' : 'Bajarildi deb belgilash'}
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                      task.done
                        ? 'bg-gradient-to-br from-violet-500 to-sky-500 border-transparent text-white'
                        : 'border-violet-300 dark:border-white/25'
                    }`}
                  >
                    {task.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                  </button>
                  <span
                    onClick={() => onToggleTask(event.id, task.id)}
                    className={`flex-1 text-sm cursor-pointer ${
                      task.done
                        ? 'line-through text-[#8980A8] dark:text-violet-200/45'
                        : 'text-[#1F1740] dark:text-white font-medium'
                    }`}
                  >
                    {task.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(event.id, task.id)}
                    aria-label="Vazifani o‘chirish"
                    className="p-1.5 rounded-lg text-rose-500/70 hover:text-rose-500 hover:bg-rose-500/10 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAdd} className="flex items-center gap-2.5">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Yangi vazifa qo‘shish..."
              className="flex-1 min-w-0 px-4 py-2.5 rounded-xl text-sm border
                bg-violet-50/70 border-violet-200 text-[#171230] placeholder:text-[#8E86AE]
                dark:bg-[#120D28] dark:border-white/15 dark:text-white dark:placeholder:text-violet-200/40"
            />
            <button
              type="submit"
              className="evently-gradient-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer active:scale-95 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              Qo‘shish
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
