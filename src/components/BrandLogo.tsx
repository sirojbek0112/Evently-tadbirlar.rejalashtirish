import { CalendarHeart } from 'lucide-react';

interface BrandLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function BrandLogo({ onClick, size = 'md' }: BrandLogoProps) {
  const iconBox = size === 'sm' ? 'w-8 h-8 rounded-xl' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const textClass = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 group whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
      aria-label="Evently bosh sahifaga o‘tish"
    >
      <span
        className={`${iconBox} bg-gradient-to-br from-violet-500 via-purple-600 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/30 group-hover:shadow-violet-500/50 transition-shadow`}
      >
        <CalendarHeart className={`${iconSize} text-white`} strokeWidth={2.2} />
      </span>
      <span
        className={`${textClass} font-extrabold tracking-tight text-[#171230] dark:text-white`}
      >
        Evently
      </span>
    </button>
  );
}
