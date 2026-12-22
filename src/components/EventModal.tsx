import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Calendar, Clock, ImagePlus, MapPin, Repeat, X } from 'lucide-react';
import type { EventCategory, EventColorKey, EventItem, RecurrenceRule } from '../types/event';
import {
  CATEGORIES,
  CATEGORY_MAP,
  EVENT_COLORS,
  PRESET_IMAGES,
  RECURRENCE_OPTIONS,
} from '../utils/constants';
import { toDateInputValue } from '../utils/dateUtils';
import { EventImage } from './EventImage';

interface EventModalProps {
  open: boolean;
  editingEvent: EventItem | null;
  initialDate?: string | null;
  onClose: () => void;
  onSave: (
    data: Omit<EventItem, 'id' | 'createdAt' | 'tasks'>,
    existingId?: string
  ) => void;
}

export function EventModal({
  open,
  editingEvent,
  initialDate,
  onClose,
  onSave,
}: EventModalProps) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [title, setTitle] = useState(editingEvent?.title ?? '');
  const [category, setCategory] = useState<EventCategory>(
    editingEvent?.category ?? 'bayram'
  );
  const [date, setDate] = useState(
    editingEvent?.date ?? initialDate ?? toDateInputValue(tomorrow)
  );
  const [time, setTime] = useState(editingEvent?.time ?? '19:00');
  const [location, setLocation] = useState(editingEvent?.location ?? '');
  const [description, setDescription] = useState(editingEvent?.description ?? '');
  const [notes, setNotes] = useState(editingEvent?.notes ?? '');
  const [color, setColor] = useState<EventColorKey>(
    editingEvent?.color ?? 'violet'
  );
  const [image, setImage] = useState<string>(
    editingEvent?.image ?? PRESET_IMAGES[1].url
  );
  const [isRecurring, setIsRecurring] = useState(
    editingEvent ? editingEvent.recurrence !== 'none' : false
  );
  const [recurrence, setRecurrence] = useState<RecurrenceRule>(
    editingEvent && editingEvent.recurrence !== 'none'
      ? editingEvent.recurrence
      : 'weekly'
  );
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Iltimos, faqat rasm faylini tanlang (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      // Compress large images onto a canvas so LocalStorage stays healthy
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setImage(canvas.toDataURL('image/jpeg', 0.78));
          setError(null);
        } else {
          setImage(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleCategoryChange = (nextCat: EventCategory) => {
    setCategory(nextCat);
    if (!editingEvent && !image.startsWith('data:')) {
      const meta = CATEGORY_MAP[nextCat];
      setImage(meta.defaultImage);
      setColor(meta.defaultColor);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Tadbir nomini kiritish majburiy.');
      return;
    }
    if (!date) {
      setError('Tadbir sanasini tanlang.');
      return;
    }
    if (!location.trim()) {
      setError('Tadbir joylashuvini kiriting.');
      return;
    }

    onSave(
      {
        title: title.trim(),
        category,
        date,
        time: time || '19:00',
        location: location.trim(),
        description: description.trim(),
        notes: notes.trim(),
        color,
        image,
        recurrence: isRecurring ? recurrence : 'none',
      },
      editingEvent?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080514]/70 backdrop-blur-md animate-modal-backdrop overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div
        className="relative w-full max-w-2xl rounded-[26px] border p-6 sm:p-7 shadow-2xl animate-modal-panel my-auto max-h-[92vh] overflow-y-auto
          bg-white border-violet-200 text-[#171230]
          dark:bg-[#1A1436] dark:border-violet-400/25 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2
              id="event-modal-title"
              className="text-xl font-bold tracking-tight"
            >
              {editingEvent ? 'Tadbirni tahrirlash' : 'Yangi tadbir yaratish'}
            </h2>
            <p className="text-xs text-[#645B85] dark:text-violet-200/65 mt-0.5">
              Barcha ma’lumotlar qurilmangizda avtomatik saqlanadi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#554C75] dark:text-violet-200/70 hover:bg-violet-500/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left column: image, color, recurrence */}
            <div className="md:col-span-5 space-y-5">
              {/* Dropzone & preview */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative aspect-[4/3] w-full rounded-2xl overflow-hidden border-2 border-dashed cursor-pointer group transition-all ${
                  dragging
                    ? 'border-violet-500 bg-violet-500/10 scale-[1.01]'
                    : 'border-violet-300/80 dark:border-violet-400/30 hover:border-violet-500'
                }`}
              >
                <EventImage
                  src={image}
                  alt="Tadbir rasmi ko‘rinishi"
                  color={color}
                  category={category}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-3 text-center">
                  <ImagePlus className="w-6 h-6 mb-1.5" />
                  <span className="text-xs font-semibold">Rasm tanlang (yoki torting)</span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {/* Preset image thumbnails */}
              <div>
                <span className="block text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-2">
                  Tayyor rasmlar
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {PRESET_IMAGES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setImage(p.url)}
                      title={p.label}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer active:scale-90 ${
                        image === p.url
                          ? 'border-violet-500 ring-2 ring-violet-500/40'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={p.url}
                        alt={p.label}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setImage(`gradient:${color}`)}
                    title="Gradient fon"
                    className={`aspect-square rounded-xl border-2 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-sky-500 transition-all cursor-pointer active:scale-90 ${
                      image.startsWith('gradient:')
                        ? 'border-violet-500 ring-2 ring-violet-500/40'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  />
                </div>
              </div>

              {/* Color Swatches */}
              <div>
                <span className="block text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-2">
                  Rang tanlang
                </span>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {EVENT_COLORS.map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => {
                        setColor(c.key);
                        if (image.startsWith('gradient:')) {
                          setImage(`gradient:${c.key}`);
                        }
                      }}
                      title={c.label}
                      aria-label={c.label}
                      style={{ backgroundColor: c.hex }}
                      className={`w-7 h-7 rounded-full transition-transform cursor-pointer active:scale-90 ${
                        color === c.key
                          ? 'ring-2 ring-offset-2 ring-violet-500 dark:ring-offset-[#1A1436] scale-110'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Recurrence */}
              <div className="rounded-2xl p-3.5 border bg-violet-50/70 border-violet-200/70 dark:bg-[#120D28] dark:border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="recurring-switch"
                    className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <Repeat className="w-3.5 h-3.5 text-violet-500 dark:text-violet-300" />
                    Takrorlanuvchi
                  </label>
                  <button
                    id="recurring-switch"
                    type="button"
                    role="switch"
                    aria-checked={isRecurring}
                    onClick={() => setIsRecurring((v) => !v)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                      isRecurring ? 'bg-violet-600' : 'bg-slate-300 dark:bg-white/15'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        isRecurring ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {isRecurring && (
                  <select
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
                    className="mt-3 w-full px-3 py-2 rounded-xl text-xs font-medium border
                      bg-white border-violet-200 text-[#171230]
                      dark:bg-[#1D163C] dark:border-white/15 dark:text-white"
                  >
                    {RECURRENCE_OPTIONS.filter((r) => r.key !== 'none').map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Right column: fields */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <label
                  htmlFor="evt-title"
                  className="block text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-1.5"
                >
                  Tadbir nomi *
                </label>
                <input
                  id="evt-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setError(null);
                  }}
                  placeholder="Masalan: Do‘stlar bilan uchrashuv"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border transition-colors
                    bg-violet-50/60 border-violet-200 text-[#171230] placeholder:text-[#8E86AE] focus:border-violet-500
                    dark:bg-[#120D28] dark:border-white/15 dark:text-white dark:placeholder:text-violet-200/40 dark:focus:border-violet-400"
                />
              </div>

              <div>
                <label
                  htmlFor="evt-cat"
                  className="block text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-1.5"
                >
                  Tadbir turi
                </label>
                <select
                  id="evt-cat"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as EventCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border
                    bg-violet-50/60 border-violet-200 text-[#171230]
                    dark:bg-[#120D28] dark:border-white/15 dark:text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="evt-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-violet-500 dark:text-violet-300" />
                    Sana
                  </label>
                  <input
                    id="evt-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm font-mono border
                      bg-violet-50/60 border-violet-200 text-[#171230]
                      dark:bg-[#120D28] dark:border-white/15 dark:text-white dark:[color-scheme:dark]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="evt-time"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 text-violet-500 dark:text-violet-300" />
                    Vaqt
                  </label>
                  <input
                    id="evt-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm font-mono border
                      bg-violet-50/60 border-violet-200 text-[#171230]
                      dark:bg-[#120D28] dark:border-white/15 dark:text-white dark:[color-scheme:dark]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="evt-location"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-1.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-pink-500 dark:text-pink-300" />
                  Joylashuv *
                </label>
                <input
                  id="evt-location"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setError(null);
                  }}
                  placeholder="Masalan: Toshkent, Park"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border
                    bg-violet-50/60 border-violet-200 text-[#171230] placeholder:text-[#8E86AE]
                    dark:bg-[#120D28] dark:border-white/15 dark:text-white dark:placeholder:text-violet-200/40"
                />
              </div>

              <div>
                <label
                  htmlFor="evt-desc"
                  className="block text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-1.5"
                >
                  Tavsif
                </label>
                <textarea
                  id="evt-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Birga ajoyib vaqt o‘tkazamiz!"
                  className="w-full px-3.5 py-2 rounded-xl text-sm border resize-none
                    bg-violet-50/60 border-violet-200 text-[#171230] placeholder:text-[#8E86AE]
                    dark:bg-[#120D28] dark:border-white/15 dark:text-white dark:placeholder:text-violet-200/40"
                />
              </div>

              <div>
                <label
                  htmlFor="evt-notes"
                  className="block text-xs font-semibold text-[#4E4570] dark:text-violet-200/80 mb-1.5"
                >
                  Qo‘shimcha izoh
                </label>
                <textarea
                  id="evt-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dress-kod, sovg‘a g‘oyasi yoki eslatma..."
                  className="w-full px-3.5 py-2 rounded-xl text-sm border resize-none
                    bg-violet-50/60 border-violet-200 text-[#171230] placeholder:text-[#8E86AE]
                    dark:bg-[#120D28] dark:border-white/15 dark:text-white dark:placeholder:text-violet-200/40"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl px-4 py-2.5 text-xs font-medium bg-rose-500/12 text-rose-700 dark:text-rose-200 border border-rose-500/25">
              {error}
            </div>
          )}

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-violet-200/60 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer active:scale-95
                bg-violet-100/80 text-[#342A5B] hover:bg-violet-200/70
                dark:bg-white/8 dark:text-violet-100 dark:hover:bg-white/15"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="evently-gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all active:scale-95"
            >
              {editingEvent ? 'O‘zgarishlarni saqlash' : 'Tadbirni saqlash'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
