import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  theme: 'dark' | 'light';
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
      title={isDark ? 'Yorug‘ rejim' : 'Tungi rejim'}
      className="relative inline-flex items-center h-9 w-[66px] rounded-full p-1 transition-colors duration-200 border cursor-pointer shrink-0
        bg-violet-100/90 border-violet-200 hover:bg-violet-200/70
        dark:bg-[#231B45] dark:border-violet-400/25 dark:hover:bg-[#2D2356]"
    >
      <span
        className={`flex items-center justify-center w-7 h-7 rounded-full transition-transform duration-200 ease-out shadow-md ${
          isDark
            ? 'translate-x-0 bg-gradient-to-br from-violet-500 to-indigo-600 text-amber-200'
            : 'translate-x-[28px] bg-gradient-to-br from-amber-400 to-orange-400 text-white'
        }`}
      >
        {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
      </span>
      <span
        className={`absolute flex items-center justify-center w-7 h-7 pointer-events-none ${
          isDark
            ? 'right-1 text-violet-300/60'
            : 'left-1 text-violet-500/60'
        }`}
      >
        {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      </span>
    </button>
  );
}
