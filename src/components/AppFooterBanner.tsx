import { ArrowRight, CalendarHeart, Clock } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';

interface AppFooterBannerProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onStartClick: () => void;
  onGoHome: () => void;
}

export function AppFooterBanner({
  theme,
  onToggleTheme,
  onStartClick,
  onGoHome,
}: AppFooterBannerProps) {
  return (
    <footer className="mt-10 space-y-6">
      {/* Promotional CTA card matching mockup bottom-right */}
      <div
        className="relative overflow-hidden rounded-[28px] border p-7 sm:p-10
          bg-gradient-to-br from-[#F1ECFE] via-white to-[#E9E4FE] border-violet-200/80
          dark:from-[#1B1242] dark:via-[#150E32] dark:to-[#121D45] dark:border-violet-400/20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-20 w-72 h-72 rounded-full bg-violet-500/20 dark:bg-violet-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 -top-20 w-60 h-60 rounded-full bg-fuchsia-500/12 dark:bg-fuchsia-500/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-lg">
            <h2
              className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug text-[#171230] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Har bir muhim kun{' '}
              <span className="evently-gradient-text">Evently</span> bilan yanada
              maxsus!
            </h2>
            <p className="mt-2.5 text-sm text-[#564D77] dark:text-violet-100/75">
              Tadbirlaringizni rejalashtiring, ortga sanang va eng go‘zal lahzalarni
              bir joyda boshqaring.
            </p>
            <button
              type="button"
              onClick={onStartClick}
              className="mt-6 evently-gradient-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-white cursor-pointer active:scale-95 transition-all"
            >
              Boshlash
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Decorative tilted preview mini-card */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <div className="w-56 rounded-2xl p-4 border shadow-2xl -rotate-3 bg-white/90 border-violet-200 dark:bg-[#1E1642]/90 dark:border-white/15 backdrop-blur">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-300">
                <CalendarHeart className="w-4 h-4" />
                Do‘stlar bilan uchrashuv
              </div>
              <div className="mt-3 rounded-xl py-2.5 px-3 bg-violet-500/12 dark:bg-violet-500/25 text-center font-mono tabular-nums text-xs font-bold text-violet-700 dark:text-violet-100 flex items-center justify-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                01 kun 03:24:17
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom slim copyright line */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-1 pb-2 text-xs text-[#6B628C] dark:text-violet-200/55">
        <div className="flex items-center gap-4">
          <BrandLogo size="sm" onClick={onGoHome} />
          <span className="hidden sm:inline">© {new Date().getFullYear()} Evently. Barcha huquqlar himoyalangan.</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </footer>
  );
}
