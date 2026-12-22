export type EventCategory =
  | 'tugilgan_kun'
  | 'bayram'
  | 'uchrashuv'
  | 'sayohat'
  | 'boshqa';

export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export type EventColorKey = 'violet' | 'pink' | 'blue' | 'cyan' | 'amber' | 'emerald';

export type NavTab = 'home' | 'events' | 'calendar' | 'stats' | 'settings';

export type EventTimeFilter = 'all' | 'upcoming' | 'past';

export interface ChecklistTask {
  id: string;
  text: string;
  done: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  location: string;
  description: string;
  notes?: string;
  color: EventColorKey;
  image: string; // Asset path, data URL, or gradient:<key>
  recurrence: RecurrenceRule;
  tasks: ChecklistTask[];
  createdAt: number;
}

export interface AppSettings {
  userName: string;
  enableConfetti: boolean;
}

export interface CountdownInfo {
  targetDate: Date;
  isPast: boolean;
  isToday: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}
