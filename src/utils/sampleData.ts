import type { EventItem } from '../types/event';
import { PRESET_IMAGES } from './constants';
import { toDateInputValue } from './dateUtils';

export function createStarterEvents(): EventItem[] {
  const now = new Date();

  const plusDays = (days: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    return toDateInputValue(d);
  };

  const todayHourLater = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  const birthdayDate = plusDays(2);
  const travelDate = plusDays(18);
  const meetupDate = plusDays(5);
  const pastDate = plusDays(-11);

  return [
    {
      id: 'evt-azizbek-birthday',
      title: 'Azizbekning tug‘ilgan kuni',
      category: 'tugilgan_kun',
      date: birthdayDate,
      time: '19:00',
      location: 'Toshkent, Park',
      description: 'Azizbekning tug‘ilgan kunini birga nishonlaymiz. Barchangizni kutamiz!',
      notes: 'Tort soat 18:30 da yetkazib beriladi. Bayramona kayfiyatda keling.',
      color: 'pink',
      image: PRESET_IMAGES[0].url,
      recurrence: 'yearly',
      tasks: [
        { id: 't1', text: 'Sovg‘a tayyorlash', done: true },
        { id: 't2', text: 'Bayram bezaklari', done: true },
        { id: 't3', text: 'Do‘stlarni taklif qilish', done: false },
        { id: 't4', text: 'Tort buyurtma qilish', done: true },
      ],
      createdAt: now.getTime() - 1000 * 60 * 60 * 48,
    },
    {
      id: 'evt-independence-day',
      title: 'Mustaqillik kuni',
      category: 'bayram',
      date: '2027-09-01',
      time: '09:00',
      location: 'O‘zbekiston',
      description: 'O‘zbekiston Respublikasi Mustaqillik kuni bayram sayli va mushakbozlik.',
      notes: 'Oila bilan markaziy xiyobonga chiqamiz.',
      color: 'blue',
      image: PRESET_IMAGES[1].url,
      recurrence: 'yearly',
      tasks: [
        { id: 't5', text: 'Bayram rejasini tuzish', done: true },
        { id: 't6', text: 'Fotoapparatni quvvatlash', done: false },
        { id: 't7', text: 'Kechki restoran bron qilish', done: false },
      ],
      createdAt: now.getTime() - 1000 * 60 * 60 * 72,
    },
    {
      id: 'evt-dushanbe-trip',
      title: 'Dushanbaga sayohat',
      category: 'sayohat',
      date: travelDate,
      time: '08:00',
      location: 'Dushanbe',
      description: 'Tog‘li manzaralar va tarixiy joylarga 4 kunlik unutilmas sayohat.',
      notes: 'Aeroportga parvozdan 2 soat oldin yetib borish zarur.',
      color: 'amber',
      image: PRESET_IMAGES[2].url,
      recurrence: 'none',
      tasks: [
        { id: 't8', text: 'Aviachiptalarni tekshirish', done: true },
        { id: 't9', text: 'Mehmonxona tasdiqlash', done: true },
        { id: 't10', text: 'Chamadon tayyorlash', done: false },
        { id: 't11', text: 'Pasport va hujjatlar', done: false },
      ],
      createdAt: now.getTime() - 1000 * 60 * 60 * 96,
    },
    {
      id: 'evt-friends-meetup',
      title: 'Do‘stlar bilan uchrashuv',
      category: 'uchrashuv',
      date: meetupDate,
      time: '18:30',
      location: 'Samarqand Darvoza, Qahvaxona',
      description: 'Har haftalik qahva ustida suhbat va yangi g‘oyalar almashish.',
      notes: 'O‘yinlar va yangi kitoblar haqida gaplashamiz.',
      color: 'violet',
      image: PRESET_IMAGES[3].url,
      recurrence: 'weekly',
      tasks: [
        { id: 't12', text: 'Stol band qilish', done: true },
        { id: 't13', text: 'Guruhda vaqtni tasdiqlash', done: false },
      ],
      createdAt: now.getTime() - 1000 * 60 * 60 * 120,
    },
    {
      id: 'evt-new-year',
      title: 'Yangi yil kechasi',
      category: 'bayram',
      date: `${now.getFullYear()}-12-31`,
      time: '23:00',
      location: 'Oilaviy xonadon, Toshkent',
      description: 'Yangi yilni oila davrasida shirin dasturxon va tilaklar bilan kutib olamiz.',
      notes: 'Barcha sovg‘alarni archa ostiga qo‘yish.',
      color: 'cyan',
      image: 'gradient:blue',
      recurrence: 'yearly',
      tasks: [
        { id: 't14', text: 'Archa bezash', done: true },
        { id: 't15', text: 'Dasturxon menyusi', done: false },
        { id: 't16', text: 'Mushaklar tayyorlash', done: false },
      ],
      createdAt: now.getTime() - 1000 * 60 * 60 * 24,
    },
    {
      id: 'evt-today-sample',
      title: 'Bugungi qisqa uchrashuv',
      category: 'uchrashuv',
      date: toDateInputValue(now),
      time: `${String(Math.min(23, todayHourLater.getHours())).padStart(2, '0')}:00`,
      location: 'Toshkent City Park',
      description: 'Bugun bo‘lib o‘tadigan muhim rejalashtirish uchrashuvi.',
      notes: 'Tabrik oynasini ko‘rish uchun tadbir kartasini bosing.',
      color: 'emerald',
      image: PRESET_IMAGES[3].url,
      recurrence: 'none',
      tasks: [
        { id: 't17', text: 'Loyiha rejasi tayyorlash', done: true },
        { id: 't18', text: 'Eslatmalarni olish', done: false },
      ],
      createdAt: now.getTime() - 1000 * 60 * 60 * 5,
    },
    {
      id: 'evt-past-bookclub',
      title: 'Kitobxonlar klubi',
      category: 'boshqa',
      date: pastDate,
      time: '17:00',
      location: 'Milliy kutubxona',
      description: 'O‘qilgan asarlar muhokamasi va tavsiyalar almashuvi.',
      notes: 'Keyingi oy uchun yangi kitob tanlandi.',
      color: 'violet',
      image: 'gradient:violet',
      recurrence: 'none',
      tasks: [
        { id: 't19', text: 'Kitobni tugatish', done: true },
        { id: 't20', text: 'Taqriz yozish', done: true },
      ],
      createdAt: now.getTime() - 1000 * 60 * 60 * 240,
    },
  ];
}
