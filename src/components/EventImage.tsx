import { useState } from 'react';
import { CalendarDays, Cake, PartyPopper, Plane, Users } from 'lucide-react';
import type { EventCategory, EventColorKey } from '../types/event';
import { COLOR_MAP } from '../utils/constants';

interface EventImageProps {
  src: string;
  alt: string;
  color: EventColorKey;
  category: EventCategory;
  className?: string;
}

function CategoryGlyph({ category }: { category: EventCategory }) {
  const cls = 'w-10 h-10 text-white/85';
  switch (category) {
    case 'tugilgan_kun':
      return <Cake className={cls} strokeWidth={1.6} />;
    case 'bayram':
      return <PartyPopper className={cls} strokeWidth={1.6} />;
    case 'sayohat':
      return <Plane className={cls} strokeWidth={1.6} />;
    case 'uchrashuv':
      return <Users className={cls} strokeWidth={1.6} />;
    default:
      return <CalendarDays className={cls} strokeWidth={1.6} />;
  }
}

export function EventImage({
  src,
  alt,
  color,
  category,
  className = 'w-full h-full object-cover',
}: EventImageProps) {
  const [failed, setFailed] = useState(false);

  const isGradient = !src || src.startsWith('gradient:') || failed;
  const gradKey = src?.startsWith('gradient:')
    ? (src.replace('gradient:', '') as EventColorKey)
    : color;
  const colorMeta = COLOR_MAP[gradKey] ?? COLOR_MAP[color] ?? COLOR_MAP.violet;

  if (isGradient) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${colorMeta.gradient} flex items-center justify-center relative overflow-hidden`}
        role="img"
        aria-label={alt}
      >
        <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-black/20 blur-2xl" />
        <CategoryGlyph category={category} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
