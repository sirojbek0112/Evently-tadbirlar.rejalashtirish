import type { CountdownInfo, EventItem } from '../types/event';
import { UZ_MONTHS } from './constants';

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function toDateInputValue(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function parseEventBaseDate(dateStr: string, timeStr: string): Date {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  const [hh, mm] = (timeStr || '00:00').split(':').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
}

export function formatUzDateDot(dateStr: string): string {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return `${pad2(d)}.${pad2(m)}.${y}`;
}

export function formatUzDateLong(date: Date): string {
  return `${date.getDate()}-${UZ_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function getNextOccurrence(event: EventItem, now: Date): Date {
  const base = parseEventBaseDate(event.date, event.time);
  if (event.recurrence === 'none') {
    return base;
  }

  // If the base event is still today or in the future, keep it.
  if (base.getTime() >= now.getTime() || isSameCalendarDay(base, now)) {
    return base;
  }

  const candidate = new Date(base.getTime());

  if (event.recurrence === 'daily') {
    candidate.setFullYear(now.getFullYear(), now.getMonth(), now.getDate());
    if (candidate.getTime() < now.getTime() && !isSameCalendarDay(candidate, now)) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return candidate;
  }

  if (event.recurrence === 'weekly') {
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const diff = now.getTime() - candidate.getTime();
    const weeks = Math.floor(diff / msPerWeek);
    candidate.setDate(candidate.getDate() + weeks * 7);
    while (candidate.getTime() < now.getTime() && !isSameCalendarDay(candidate, now)) {
      candidate.setDate(candidate.getDate() + 7);
    }
    return candidate;
  }

  if (event.recurrence === 'monthly') {
    const desiredDay = base.getDate();
    let year = now.getFullYear();
    let month = now.getMonth();
    const makeMonthDate = (y: number, m: number) => {
      const lastDay = new Date(y, m + 1, 0).getDate();
      return new Date(y, m, Math.min(desiredDay, lastDay), base.getHours(), base.getMinutes(), 0, 0);
    };
    let next = makeMonthDate(year, month);
    if (next.getTime() < now.getTime() && !isSameCalendarDay(next, now)) {
      month += 1;
      if (month > 11) {
        month = 0;
        year += 1;
      }
      next = makeMonthDate(year, month);
    }
    return next;
  }

  // Yearly
  const desiredMonth = base.getMonth();
  const desiredDay = base.getDate();
  let year = now.getFullYear();
  const makeYearDate = (y: number) => {
    const lastDay = new Date(y, desiredMonth + 1, 0).getDate();
    return new Date(y, desiredMonth, Math.min(desiredDay, lastDay), base.getHours(), base.getMinutes(), 0, 0);
  };
  let next = makeYearDate(year);
  if (next.getTime() < now.getTime() && !isSameCalendarDay(next, now)) {
    next = makeYearDate(year + 1);
  }
  return next;
}

export function getCountdown(event: EventItem, now: Date): CountdownInfo {
  const targetDate = getNextOccurrence(event, now);
  const diffMs = targetDate.getTime() - now.getTime();
  const isToday = isSameCalendarDay(targetDate, now);

  if (diffMs <= 0) {
    return {
      targetDate,
      isPast: !isToday || diffMs < -60 * 60 * 1000 * 24,
      isToday,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: diffMs,
    };
  }

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    targetDate,
    isPast: false,
    isToday,
    days,
    hours,
    minutes,
    seconds,
    totalMs: diffMs,
  };
}

export function isEventOnDay(event: EventItem, day: Date): boolean {
  const base = parseEventBaseDate(event.date, event.time);
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const baseStart = new Date(base.getFullYear(), base.getMonth(), base.getDate()).getTime();

  if (isSameCalendarDay(base, day)) return true;
  if (event.recurrence === 'none') return false;
  if (dayStart < baseStart) return false;

  if (event.recurrence === 'daily') return true;

  if (event.recurrence === 'weekly') {
    return base.getDay() === day.getDay();
  }

  if (event.recurrence === 'monthly') {
    const lastDay = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
    return day.getDate() === Math.min(base.getDate(), lastDay);
  }

  if (event.recurrence === 'yearly') {
    const lastDay = new Date(day.getFullYear(), base.getMonth() + 1, 0).getDate();
    return (
      day.getMonth() === base.getMonth() &&
      day.getDate() === Math.min(base.getDate(), lastDay)
    );
  }

  return false;
}

/**
 * Returns a Monday-first grid (42 cells = 6 weeks) for a given month.
 */
export function buildMonthGrid(year: number, month: number): Date[] {
  const firstOfMonth = new Date(year, month, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);
  const cells: Date[] = [];
  for (let i = 0; i < 42; i++) {
    cells.push(
      new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
    );
  }
  return cells;
}

/**
 * Returns a Monday-first array of 7 dates containing the reference date.
 */
export function buildWeekDates(ref: Date): Date[] {
  const offset = (ref.getDay() + 6) % 7;
  const monday = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - offset);
  return Array.from(
    { length: 7 },
    (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
  );
}

export function getTaskProgress(event: EventItem): {
  done: number;
  total: number;
  percent: number;
} {
  const total = event.tasks.length;
  if (total === 0) return { done: 0, total: 0, percent: 0 };
  const done = event.tasks.filter((t) => t.done).length;
  return { done, total, percent: Math.round((done / total) * 100) };
}

export function formatShortCountdown(info: CountdownInfo): string {
  if (info.isToday && info.totalMs <= 0) {
    return 'Bugun!';
  }
  if (info.isPast) {
    return 'O‘tib ketgan';
  }
  if (info.days > 0) {
    return `${info.days} kun ${pad2(info.hours)}:${pad2(info.minutes)}:${pad2(info.seconds)}`;
  }
  return `${pad2(info.hours)}:${pad2(info.minutes)}:${pad2(info.seconds)}`;
}
