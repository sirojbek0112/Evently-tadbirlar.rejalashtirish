import { Calendar, Plus, Sparkles } from 'lucide-react';
import { HERO_ILLUSTRATION } from '../utils/constants';

interface HeroBannerProps {
  onCreateClick: () => void;
  onCalendarClick: () => void;
}

export function HeroBanner({ onCreateClick, onCalendarClick }: HeroBannerProps) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] border border-violet-200/80 dark:border-violet-400/20
        bg-gradient-to-br from-[#F3EFFE] via-[#FFFFFF] to-[#EAE6FD]
        dark:from-[#161032] dark:via-[#120D29] dark:to-[#1B1242]
        shadow-xl shadow-violet-950/10 dark:shadow-black/40"
    >
      {/* Ambient glowing orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-violet-500/20 dark:bg-violet-600/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-fuchsia-500/15 dark:bg-fuchsia-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-96 h-96 rounded-full bg-blue-500/12 dark:bg-blue-600/20 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-11">
        {/* Left copy */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-violet-700 dark:text-violet-200/90 mb-4 px-3.5 py-1.5 rounded-full bg-violet-500/10 dark:bg-white/8 border border-violet-500/20 dark:border-white/12">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-500 dark:text-amber-300" />
            Hayotingizdagi muhim lahzalar
          </p>

          <h1
            className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.12] text-[#171230] dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            Evently —{' '}
            <span className="block sm:inline">Tadbirlar </span>
            <span className="evently-gradient-text">rejalashtiruvchisi</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#4E4570] dark:text-violet-100/75">
            Tug‘ilgan kunlar, uchrashuvlar, bayramlar va boshqa tadbirlarni osongina
            rejalashtiring va har bir muhim kunga ortga sanash bilan tayyorlaning.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onCreateClick}
              className="evently-gradient-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-white cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Yangi tadbir yaratish
            </button>

            <button
              type="button"
              onClick={onCalendarClick}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold cursor-pointer transition-all duration-200 active:scale-95 whitespace-nowrap shrink-0
                bg-white/90 text-[#281F4F] border border-violet-300/70 hover:bg-violet-50 hover:border-violet-400
                dark:bg-white/6 dark:text-white dark:border-white/20 dark:hover:bg-white/12 dark:hover:border-violet-300/50"
            >
              <Calendar className="w-4 h-4" />
              Kalendarni ko‘rish
            </button>
          </div>
        </div>

        {/* Right visual illustration */}
        <div className="lg:col-span-5 relative flex items-center justify-center">
          <div className="relative w-full max-w-[380px] aspect-[4/3] animate-float-slow">
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-3xl bg-gradient-to-tr from-violet-600/35 via-fuchsia-500/20 to-sky-500/25 blur-2xl"
            />
            <img
              src={HERO_ILLUSTRATION}
              alt="Evently 3D kalendar va sovg‘a bezagi"
              referrerPolicy="no-referrer"
              className="relative w-full h-full object-cover rounded-[26px] hero-art-mask dark:mix-blend-screen shadow-2xl shadow-violet-900/20"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
