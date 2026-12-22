import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Home,
  PartyPopper,
  Plus,
  Search,
  Settings,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  EventCategory,
  EventItem,
  EventTimeFilter,
  NavTab,
} from './types/event';
import { CATEGORIES } from './utils/constants';
import { getCountdown, toDateInputValue } from './utils/dateUtils';
import { createStarterEvents } from './utils/sampleData';
import {
  hasGreetedToday,
  loadEvents,
  loadSettings,
  loadTheme,
  markGreetedToday,
  saveEvents,
  saveSettings,
  saveTheme,
} from './utils/storage';
import { AppFooterBanner } from './components/AppFooterBanner';
import { BrandLogo } from './components/BrandLogo';
import { CalendarPageView } from './components/CalendarPageView';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { EventCard } from './components/EventCard';
import { EventDetailView } from './components/EventDetailView';
import { EventModal } from './components/EventModal';
import { GreetingModal } from './components/GreetingModal';
import { HeroBanner } from './components/HeroBanner';
import { MiniCalendarWidget } from './components/MiniCalendarWidget';
import { PrepWidget } from './components/PrepWidget';
import { SettingsView } from './components/SettingsView';
import { StatsView } from './components/StatsView';
import { SuccessModal } from './components/SuccessModal';
import { ThemeToggle } from './components/ThemeToggle';

const NAV_ITEMS: { key: NavTab; label: string; icon: typeof Home }[] = [
  { key: 'home', label: 'Bosh sahifa', icon: Home },
  { key: 'events', label: 'Tadbirlar', icon: CalendarDays },
  { key: 'calendar', label: 'Kalendar', icon: Calendar },
  { key: 'stats', label: 'Statistika', icon: BarChart3 },
  { key: 'settings', label: 'Sozlamalar', icon: Settings },
];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [events, setEvents] = useState<EventItem[]>(() => loadEvents());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  // Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | 'all'>('all');
  const [timeFilter, setTimeFilter] = useState<EventTimeFilter>('upcoming');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(() => new Date());

  // Modals & notifications
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [modalInitialDate, setModalInitialDate] = useState<string | null>(null);
  const [createdEvent, setCreatedEvent] = useState<EventItem | null>(null);
  const [highlightedEventId, setHighlightedEventId] = useState<string | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [greetingEvent, setGreetingEvent] = useState<EventItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const eventsSectionRef = useRef<HTMLDivElement>(null);

  // Live 1-second timer tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist events and settings to LocalStorage
  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Escape key closes open modals
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (deletingEvent) setDeletingEvent(null);
      else if (greetingEvent) setGreetingEvent(null);
      else if (createdEvent) setCreatedEvent(null);
      else if (eventModalOpen) setEventModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [deletingEvent, greetingEvent, createdEvent, eventModalOpen]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Today's events (including recurring occurrences)
  const todayEvents = useMemo(() => {
    return events.filter((ev) => getCountdown(ev, now).isToday);
  }, [events, now]);

  // Filtered and sorted events
  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return events
      .map((ev) => ({ ev, cd: getCountdown(ev, now) }))
      .filter(({ ev, cd }) => {
        if (categoryFilter !== 'all' && ev.category !== categoryFilter) {
          return false;
        }
        if (timeFilter === 'upcoming' && cd.isPast && !cd.isToday) {
          return false;
        }
        if (timeFilter === 'past' && (!cd.isPast || cd.isToday)) {
          return false;
        }
        if (q) {
          const hay = `${ev.title} ${ev.location} ${ev.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (timeFilter === 'past') {
          return b.cd.targetDate.getTime() - a.cd.targetDate.getTime();
        }
        return a.cd.targetDate.getTime() - b.cd.targetDate.getTime();
      })
      .map(({ ev }) => ev);
  }, [events, searchQuery, categoryFilter, timeFilter, now]);

  // Featured event for right-rail preparation widget
  const featuredPrepEvent = useMemo(() => {
    const upcoming = events
      .map((ev) => ({ ev, cd: getCountdown(ev, now) }))
      .filter(({ cd }) => !cd.isPast || cd.isToday)
      .sort((a, b) => a.cd.targetDate.getTime() - b.cd.targetDate.getTime());

    const withTasks = upcoming.find(({ ev }) => ev.tasks.length > 0);
    return withTasks?.ev ?? upcoming[0]?.ev ?? events[0] ?? null;
  }, [events, now]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  // Handlers
  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    setSelectedEventId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreateModal = (initialDateStr?: string) => {
    setEditingEvent(null);
    setModalInitialDate(initialDateStr ?? null);
    setEventModalOpen(true);
  };

  const handleOpenEditModal = (ev: EventItem) => {
    setEditingEvent(ev);
    setModalInitialDate(null);
    setEventModalOpen(true);
  };

  const handleOpenEventDetail = (eventId: string) => {
    setSelectedEventId(eventId);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Auto-trigger special greeting modal once per day when opening an event occurring today
    const target = events.find((e) => e.id === eventId);
    if (target) {
      const cd = getCountdown(target, new Date());
      const todayKey = toDateInputValue(new Date());
      if (cd.isToday && !hasGreetedToday(target.id, todayKey)) {
        markGreetedToday(target.id, todayKey);
        window.setTimeout(() => setGreetingEvent(target), 350);
      }
    }
  };

  const handleSaveEvent = (
    data: Omit<EventItem, 'id' | 'createdAt' | 'tasks'>,
    existingId?: string
  ) => {
    if (existingId) {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === existingId ? { ...ev, ...data } : ev))
      );
      setEventModalOpen(false);
      setEditingEvent(null);
      showToast('Tadbir muvaffaqiyatli yangilandi');
      return;
    }

    const newItem: EventItem = {
      ...data,
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tasks: [],
      createdAt: Date.now(),
    };

    setEvents((prev) => [newItem, ...prev]);
    setEventModalOpen(false);
    setTimeFilter('all');
    setCategoryFilter('all');
    setCreatedEvent(newItem);
    setHighlightedEventId(newItem.id);
    window.setTimeout(() => setHighlightedEventId(null), 1800);
  };

  const handleConfirmDelete = (id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
    setDeletingEvent(null);
    if (selectedEventId === id) {
      setSelectedEventId(null);
    }
    showToast('Tadbir o‘chirildi');
  };

  const handleToggleTask = (eventId: string, taskId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              tasks: ev.tasks.map((t) =>
                t.id === taskId ? { ...t, done: !t.done } : t
              ),
            }
          : ev
      )
    );
  };

  const handleAddTask = (eventId: string, text: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              tasks: [
                ...ev.tasks,
                { id: `t-${Date.now()}`, text, done: false },
              ],
            }
          : ev
      )
    );
    showToast('Vazifa qo‘shildi');
  };

  const handleDeleteTask = (eventId: string, taskId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, tasks: ev.tasks.filter((t) => t.id !== taskId) }
          : ev
      )
    );
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleResetSample = () => {
    const starter = createStarterEvents();
    setEvents(starter);
    setSelectedEventId(null);
    showToast('Namuna tadbirlar tiklandi');
  };

  const handleCalendarDayPick = (date: Date) => {
    setSelectedCalendarDate(date);
    setActiveTab('calendar');
    setSelectedEventId(null);
  };

  const userInitial = (settings.userName || 'S').trim().charAt(0).toUpperCase();

  // Reusable events listing panel for both Home and Events tabs
  const renderEventsDirectory = (compactWithRightRail: boolean) => (
    <div
      ref={eventsSectionRef}
      className={
        compactWithRightRail
          ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start'
          : 'space-y-6'
      }
    >
      <div className={compactWithRightRail ? 'xl:col-span-8 space-y-5' : 'space-y-5'}>
        {/* Search & Time Filters Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C739E] dark:text-violet-200/50 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tadbirlarni qidirish..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl text-sm border transition-colors
                bg-white/90 border-violet-200/80 text-[#171230] placeholder:text-[#8E86AE] focus:border-violet-500
                dark:bg-[#191333]/90 dark:border-white/10 dark:text-white dark:placeholder:text-violet-200/45 dark:focus:border-violet-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Qidiruvni tozalash"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7C739E] hover:text-violet-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center p-1 rounded-2xl border shrink-0
            bg-white/85 border-violet-200/80
            dark:bg-[#191333]/90 dark:border-white/10"
          >
            {(
              [
                { key: 'upcoming', label: 'Yaqinlashayotgan' },
                { key: 'past', label: 'O‘tib ketgan' },
                { key: 'all', label: 'Barchasi' },
              ] as { key: EventTimeFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTimeFilter(opt.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  timeFilter === opt.key
                    ? 'evently-gradient-btn text-white'
                    : 'text-[#59507A] dark:text-violet-200/70 hover:text-[#171230] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category filter bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
              categoryFilter === 'all'
                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 border-transparent text-white shadow-md shadow-violet-500/25'
                : 'bg-white/80 border-violet-200/80 text-[#4E4570] hover:border-violet-400 dark:bg-white/[0.04] dark:border-white/10 dark:text-violet-100/80 dark:hover:bg-white/10'
            }`}
          >
            Barchasi
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategoryFilter(cat.key)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
                categoryFilter === cat.key
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 border-transparent text-white shadow-md shadow-violet-500/25'
                  : 'bg-white/80 border-violet-200/80 text-[#4E4570] hover:border-violet-400 dark:bg-white/[0.04] dark:border-white/10 dark:text-violet-100/80 dark:hover:bg-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        {filteredEvents.length === 0 ? (
          <div
            className="rounded-[24px] border border-dashed py-14 px-6 text-center
              bg-white/70 border-violet-300/80
              dark:bg-[#191333]/60 dark:border-white/15"
          >
            <CalendarDays className="w-10 h-10 mx-auto text-violet-500/70 mb-3" />
            <h3 className="text-base font-bold text-[#171230] dark:text-white">
              Mos tadbir topilmadi
            </h3>
            <p className="mt-1.5 text-sm text-[#645B85] dark:text-violet-200/65 max-w-md mx-auto">
              Qidiruv so‘zini o‘zgartirib ko‘ring yoki yangi tadbir yaratib rejalashtirishni boshlang.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {(searchQuery || categoryFilter !== 'all' || timeFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('all');
                    setTimeFilter('all');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-violet-300 text-violet-700 hover:bg-violet-50 dark:border-white/15 dark:text-white dark:hover:bg-white/10 cursor-pointer"
                >
                  Filtrlarni tozalash
                </button>
              )}
              <button
                type="button"
                onClick={() => handleOpenCreateModal()}
                className="evently-gradient-btn inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4" />
                Yangi tadbir
              </button>
            </div>
          </div>
        ) : (
          <div
            className={
              compactWithRightRail
                ? 'grid grid-cols-1 md:grid-cols-2 gap-5'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
            }
          >
            {filteredEvents.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                now={now}
                isHighlighted={highlightedEventId === ev.id}
                onOpen={handleOpenEventDetail}
                onEdit={handleOpenEditModal}
                onDelete={(item) => setDeletingEvent(item)}
                onOpenGreeting={(item) => setGreetingEvent(item)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Right Rail Widgets on Home */}
      {compactWithRightRail && (
        <aside className="xl:col-span-4 space-y-6">
          <MiniCalendarWidget
            events={events}
            now={now}
            selectedDate={selectedCalendarDate}
            onSelectDate={handleCalendarDayPick}
            onOpenFullCalendar={() => handleNavigate('calendar')}
          />
          <PrepWidget
            event={featuredPrepEvent}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onOpenEvent={handleOpenEventDetail}
          />
        </aside>
      )}
    </div>
  );

  return (
    <div className="min-h-screen evently-canvas flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-[248px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r px-4 py-6 z-30
          bg-white/75 border-violet-200/75 backdrop-blur-xl
          dark:bg-[#120D28]/90 dark:border-white/8"
      >
        <div className="px-2 mb-8">
          <BrandLogo onClick={() => handleNavigate('home')} />
        </div>

        <nav className="flex-1 space-y-1.5" aria-label="Asosiy menyu">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = !selectedEventId && activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavigate(item.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                  isActive
                    ? 'evently-gradient-btn text-white'
                    : 'text-[#554C75] hover:bg-violet-500/10 hover:text-[#171230] dark:text-violet-200/75 dark:hover:bg-white/6 dark:hover:text-white'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Quick Create inside sidebar */}
        <button
          type="button"
          onClick={() => handleOpenCreateModal()}
          className="mb-5 w-full py-2.5 px-3 rounded-2xl text-xs font-semibold border border-dashed flex items-center justify-center gap-1.5 cursor-pointer transition-colors
            border-violet-300 text-violet-700 hover:bg-violet-500/10
            dark:border-violet-400/35 dark:text-violet-200 dark:hover:bg-violet-500/15"
        >
          <Plus className="w-4 h-4" />
          Yangi tadbir
        </button>

        {/* Profile footer */}
        <button
          type="button"
          onClick={() => handleNavigate('settings')}
          className="w-full flex items-center gap-3 p-2.5 rounded-2xl border transition-colors cursor-pointer text-left
            bg-violet-50/70 border-violet-200/70 hover:bg-violet-100/80
            dark:bg-white/[0.04] dark:border-white/10 dark:hover:bg-white/10"
        >
          <span className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-sky-400 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-md">
            {userInitial}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-[#171230] dark:text-white truncate">
              {settings.userName}
            </span>
            <span className="block text-[11px] text-[#6A618B] dark:text-violet-200/60">
              {events.length} ta tadbir
            </span>
          </span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header
          className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b backdrop-blur-xl
            bg-white/80 border-violet-200/70
            dark:bg-[#0D0920]/80 dark:border-white/8"
        >
          <div className="lg:hidden">
            <BrandLogo size="sm" onClick={() => handleNavigate('home')} />
          </div>

          <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#59507A] dark:text-violet-200/75">
            {NAV_ITEMS.map((item) => {
              const isActive = !selectedEventId && activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavigate(item.key)}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                    isActive
                      ? 'text-violet-600 dark:text-white font-semibold border-b-2 border-violet-500'
                      : 'hover:text-[#171230] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button
              type="button"
              onClick={() => handleOpenCreateModal()}
              className="evently-gradient-btn inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Yangi tadbir</span>
              <span className="sm:hidden">Qo‘shish</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-10">
          {selectedEvent ? (
            <EventDetailView
              event={selectedEvent}
              now={now}
              onBack={() => setSelectedEventId(null)}
              onEdit={handleOpenEditModal}
              onDelete={(ev) => setDeletingEvent(ev)}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onOpenGreeting={(ev) => setGreetingEvent(ev)}
            />
          ) : activeTab === 'home' ? (
            <div className="space-y-7">
              <HeroBanner
                onCreateClick={() => handleOpenCreateModal()}
                onCalendarClick={() => handleNavigate('calendar')}
              />

              {/* Celebratory banner when at least one event happens today */}
              {todayEvents.length > 0 && (
                <div
                  className="rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4
                    bg-gradient-to-r from-emerald-500/12 via-violet-500/10 to-fuchsia-500/12 border-emerald-500/30
                    dark:from-emerald-500/15 dark:via-violet-500/15 dark:to-fuchsia-500/15 dark:border-emerald-400/25"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-violet-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/25">
                      <PartyPopper className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#171230] dark:text-white truncate">
                        Bugun maxsus kun: {todayEvents[0].title}
                      </div>
                      <p className="text-xs text-[#544A78] dark:text-violet-100/75 truncate">
                        {todayEvents.length > 1
                          ? `Bugun jami ${todayEvents.length} ta tadbir bor. Tabrik oynasini oching!`
                          : 'Bugungi tadbir uchun maxsus tabrik oynasi tayyor.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGreetingEvent(todayEvents[0])}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-violet-600 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95"
                  >
                    Tabrikni ochish
                  </button>
                </div>
              )}

              {renderEventsDirectory(true)}

              <AppFooterBanner
                theme={theme}
                onToggleTheme={toggleTheme}
                onStartClick={() => handleOpenCreateModal()}
                onGoHome={() => handleNavigate('home')}
              />
            </div>
          ) : activeTab === 'events' ? (
            <div className="space-y-6 animate-modal-panel">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#171230] dark:text-white">
                    Barcha tadbirlar
                  </h2>
                  <p className="mt-1 text-sm text-[#645B85] dark:text-violet-200/65">
                    Jami {events.length} ta rejalashtirilgan tadbir
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenCreateModal()}
                  className="evently-gradient-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Tadbir yaratish
                </button>
              </div>
              {renderEventsDirectory(false)}
            </div>
          ) : activeTab === 'calendar' ? (
            <CalendarPageView
              events={events}
              now={now}
              selectedDate={selectedCalendarDate}
              onSelectDate={setSelectedCalendarDate}
              onOpenEvent={handleOpenEventDetail}
              onCreateOnDate={(dateStr) => handleOpenCreateModal(dateStr)}
            />
          ) : activeTab === 'stats' ? (
            <StatsView
              events={events}
              now={now}
              onOpenEvent={handleOpenEventDetail}
            />
          ) : (
            <SettingsView
              settings={settings}
              theme={theme}
              events={events}
              onToggleTheme={toggleTheme}
              onUpdateSettings={handleUpdateSettings}
              onImportEvents={(imported) => setEvents(imported)}
              onResetSample={handleResetSample}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobil menyu"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 px-2 border-t backdrop-blur-xl flex items-center justify-around
          bg-white/92 border-violet-200/80
          dark:bg-[#110C26]/95 dark:border-white/10"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = !selectedEventId && activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavigate(item.key)}
              className={`flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer min-w-[56px] ${
                isActive
                  ? 'text-violet-600 dark:text-violet-300'
                  : 'text-[#776E99] dark:text-violet-200/55'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold truncate">
                {item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {eventModalOpen && (
        <EventModal
          key={editingEvent?.id ?? modalInitialDate ?? 'new'}
          open={eventModalOpen}
          editingEvent={editingEvent}
          initialDate={modalInitialDate}
          onClose={() => {
            setEventModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}

      <SuccessModal
        event={createdEvent}
        enableConfetti={settings.enableConfetti}
        onClose={() => setCreatedEvent(null)}
        onOpenEvent={handleOpenEventDetail}
      />

      <GreetingModal
        event={greetingEvent}
        enableConfetti={settings.enableConfetti}
        onClose={() => setGreetingEvent(null)}
        onOpenEvent={handleOpenEventDetail}
      />

      <ConfirmDeleteModal
        event={deletingEvent}
        onCancel={() => setDeletingEvent(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-semibold shadow-2xl border animate-toast-in
            bg-[#1B1438] text-white border-violet-400/30
            dark:bg-white dark:text-[#171230] dark:border-violet-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          {toast}
        </div>
      )}
    </div>
  );
}
