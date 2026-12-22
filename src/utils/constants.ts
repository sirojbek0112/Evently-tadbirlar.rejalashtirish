import type { EventCategory, EventColorKey, RecurrenceRule } from '../types/event';

export const HERO_ILLUSTRATION =
  '/src/assets/images/hero_calendar_3d_1797678004843.jpg';

export const PRESET_IMAGES = [
  {
    id: 'birthday',
    label: 'Tug‘ilgan kun torti',
    url: '/src/assets/images/event_birthday_cake_1797678005157.jpg',
  },
  {
    id: 'holiday',
    label: 'Bayram sharlari',
    url: '/src/assets/images/event_holiday_balloons_1797678005719.jpg',
  },
  {
    id: 'travel',
    label: 'Sayohat parvozi',
    url: '/src/assets/images/event_travel_plane_1797678005693.jpg',
  },
  {
    id: 'meeting',
    label: 'Do‘stona uchrashuv',
    url: '/src/assets/images/event_meeting_coffee_1797678006680.jpg',
  },
];

export interface CategoryMeta {
  key: EventCategory;
  label: string;
  greetingHeading: string;
  greetingMessage: string;
  defaultColor: EventColorKey;
  defaultImage: string;
  accentClass: string;
  dotColor: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: 'tugilgan_kun',
    label: 'Tug‘ilgan kun',
    greetingHeading: 'Tug‘ilgan kun muborak bo‘lsin!',
    greetingMessage:
      'Ushbu go‘zal kun quvonch, sog‘lik, baxt va unutilmas lahzalarga to‘la bo‘lsin!',
    defaultColor: 'pink',
    defaultImage: PRESET_IMAGES[0].url,
    accentClass: 'text-pink-500 dark:text-pink-300',
    dotColor: '#EC4899',
  },
  {
    key: 'bayram',
    label: 'Bayram',
    greetingHeading: 'Bayramingiz muborak!',
    greetingMessage:
      'Har bir oningiz bayramona kayfiyat, iliq tabassum va yaqinlaringiz mehriga boy bo‘lsin!',
    defaultColor: 'blue',
    defaultImage: PRESET_IMAGES[1].url,
    accentClass: 'text-sky-500 dark:text-sky-300',
    dotColor: '#38BDF8',
  },
  {
    key: 'uchrashuv',
    label: 'Uchrashuv',
    greetingHeading: 'Bugun muhim uchrashuv kuni!',
    greetingMessage:
      'Suhbatingiz mazmunli, kayfiyatingiz a’lo va natijalaringiz kutilganidan ham zo‘r bo‘lsin!',
    defaultColor: 'violet',
    defaultImage: PRESET_IMAGES[3].url,
    accentClass: 'text-violet-500 dark:text-violet-300',
    dotColor: '#A855F7',
  },
  {
    key: 'sayohat',
    label: 'Sayohat',
    greetingHeading: 'Yo‘lingiz bexatar bo‘lsin!',
    greetingMessage:
      'Yangi taassurotlar, go‘zal manzaralar va esda qolarli sarguzashtlar tilaymiz!',
    defaultColor: 'amber',
    defaultImage: PRESET_IMAGES[2].url,
    accentClass: 'text-amber-500 dark:text-amber-300',
    dotColor: '#F59E0B',
  },
  {
    key: 'boshqa',
    label: 'Boshqa',
    greetingHeading: 'Bugun maxsus kun!',
    greetingMessage:
      'Rejalashtirgan bu muhim kuningiz a’lo darajada o‘tishiga tilakdoshmiz!',
    defaultColor: 'emerald',
    defaultImage: 'gradient:violet',
    accentClass: 'text-emerald-500 dark:text-emerald-300',
    dotColor: '#10B981',
  },
];

export const CATEGORY_MAP: Record<EventCategory, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<EventCategory, CategoryMeta>
);

export interface ColorMeta {
  key: EventColorKey;
  label: string;
  hex: string;
  gradient: string;
  barBg: string;
  ringColor: string;
  softBorder: string;
}

export const EVENT_COLORS: ColorMeta[] = [
  {
    key: 'violet',
    label: 'Binafsha',
    hex: '#8B5CF6',
    gradient: 'from-violet-600 via-purple-600 to-indigo-700',
    barBg: 'bg-violet-500/18 text-violet-700 dark:bg-violet-500/22 dark:text-violet-200',
    ringColor: '#8B5CF6',
    softBorder: 'border-violet-500/35',
  },
  {
    key: 'pink',
    label: 'Pushti',
    hex: '#EC4899',
    gradient: 'from-fuchsia-600 via-pink-500 to-rose-600',
    barBg: 'bg-pink-500/15 text-pink-700 dark:bg-pink-500/22 dark:text-pink-200',
    ringColor: '#EC4899',
    softBorder: 'border-pink-500/35',
  },
  {
    key: 'blue',
    label: 'Ko‘k',
    hex: '#3B82F6',
    gradient: 'from-blue-600 via-indigo-600 to-sky-600',
    barBg: 'bg-blue-500/15 text-blue-700 dark:bg-blue-500/22 dark:text-sky-200',
    ringColor: '#3B82F6',
    softBorder: 'border-blue-500/35',
  },
  {
    key: 'cyan',
    label: 'Moviy',
    hex: '#06B6D4',
    gradient: 'from-cyan-500 via-sky-500 to-blue-600',
    barBg: 'bg-cyan-500/15 text-cyan-800 dark:bg-cyan-500/22 dark:text-cyan-200',
    ringColor: '#06B6D4',
    softBorder: 'border-cyan-500/35',
  },
  {
    key: 'amber',
    label: 'Oltin',
    hex: '#F59E0B',
    gradient: 'from-amber-500 via-orange-500 to-pink-600',
    barBg: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/22 dark:text-amber-200',
    ringColor: '#F59E0B',
    softBorder: 'border-amber-500/35',
  },
  {
    key: 'emerald',
    label: 'Zumrad',
    hex: '#10B981',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-600',
    barBg: 'bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/22 dark:text-emerald-200',
    ringColor: '#10B981',
    softBorder: 'border-emerald-500/35',
  },
];

export const COLOR_MAP: Record<EventColorKey, ColorMeta> = EVENT_COLORS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<EventColorKey, ColorMeta>
);

export const RECURRENCE_OPTIONS: { key: RecurrenceRule; label: string }[] = [
  { key: 'none', label: 'Takrorlanmaydi' },
  { key: 'daily', label: 'Har kuni' },
  { key: 'weekly', label: 'Har hafta' },
  { key: 'monthly', label: 'Har oy' },
  { key: 'yearly', label: 'Har yil' },
];

export const RECURRENCE_LABELS: Record<RecurrenceRule, string> = {
  none: 'Bir marta',
  daily: 'Har kuni',
  weekly: 'Har hafta',
  monthly: 'Har oy',
  yearly: 'Har yil',
};

export const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

export const UZ_WEEKDAYS_SHORT = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

export const UZ_WEEKDAYS_FULL = [
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
  'Yakshanba',
];
