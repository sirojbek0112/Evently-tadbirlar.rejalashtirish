import type { AppSettings, EventItem } from '../types/event';
import { createStarterEvents } from './sampleData';

const EVENTS_KEY = 'evently_events_v1';
const SETTINGS_KEY = 'evently_settings_v1';
const THEME_KEY = 'evently_theme';
const GREETED_KEY = 'evently_greeted_today';

export function loadEvents(): EventItem[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) {
      const starter = createStarterEvents();
      saveEvents(starter);
      return starter;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return createStarterEvents();
    }
    return parsed as EventItem[];
  } catch {
    return createStarterEvents();
  }
}

export function saveEvents(events: EventItem[]): void {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch {
    // Handle storage quota silently
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { userName: 'Sirojbek', enableConfetti: true };
    }
    const parsed = JSON.parse(raw);
    return {
      userName: typeof parsed.userName === 'string' && parsed.userName.trim() ? parsed.userName : 'Sirojbek',
      enableConfetti: typeof parsed.enableConfetti === 'boolean' ? parsed.enableConfetti : true,
    };
  } catch {
    return { userName: 'Sirojbek', enableConfetti: true };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage error
  }
}

export function loadTheme(): 'dark' | 'light' {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function hasGreetedToday(eventId: string, todayKey: string): boolean {
  try {
    const raw = localStorage.getItem(GREETED_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[eventId] === todayKey;
  } catch {
    return false;
  }
}

export function markGreetedToday(eventId: string, todayKey: string): void {
  try {
    const raw = localStorage.getItem(GREETED_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[eventId] = todayKey;
    localStorage.setItem(GREETED_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}
