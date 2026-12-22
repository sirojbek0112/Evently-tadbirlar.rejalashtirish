import { useRef, useState, type ChangeEvent } from 'react';
import { Download, RotateCcw, Sparkles, Upload, User } from 'lucide-react';
import type { AppSettings, EventItem } from '../types/event';
import { ThemeToggle } from './ThemeToggle';

interface SettingsViewProps {
  settings: AppSettings;
  theme: 'dark' | 'light';
  events: EventItem[];
  onToggleTheme: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportEvents: (events: EventItem[]) => void;
  onResetSample: () => void;
  onNotify: (msg: string) => void;
}

export function SettingsView({
  settings,
  theme,
  events,
  onToggleTheme,
  onUpdateSettings,
  onImportEvents,
  onResetSample,
  onNotify,
}: SettingsViewProps) {
  const [nameDraft, setNameDraft] = useState(settings.userName);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveName = () => {
    const cleaned = nameDraft.trim() || 'Sirojbek';
    onUpdateSettings({ userName: cleaned });
    setNameDraft(cleaned);
    onNotify('Ism saqlandi');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evently-tadbirlar-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Zaxira nusxa yuklab olindi');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          onNotify('Noto‘g‘ri fayl formati');
          return;
        }
        onImportEvents(parsed as EventItem[]);
        onNotify(`${parsed.length} ta tadbir yuklandi`);
      } catch {
        onNotify('JSON faylni o‘qib bo‘lmadi');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6 animate-modal-panel">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#171230] dark:text-white">
          Sozlamalar
        </h2>
        <p className="mt-1 text-sm text-[#645B85] dark:text-violet-200/65">
          Profil, ko‘rinish va LocalStorage zaxira nusxalarini boshqaring.
        </p>
      </div>

      {/* Profile */}
      <section
        className="rounded-[24px] p-6 border
          bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
          dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#171230] dark:text-white">
              Profil
            </h3>
            <p className="text-xs text-[#645B85] dark:text-violet-200/65">
              Chap menyuda ko‘rinadigan ismingiz
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder="Ismingiz"
            className="flex-1 px-4 py-2.5 rounded-xl text-sm border
              bg-violet-50/70 border-violet-200 text-[#171230]
              dark:bg-[#120D28] dark:border-white/15 dark:text-white"
          />
          <button
            type="button"
            onClick={handleSaveName}
            className="evently-gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer active:scale-95 transition-all shrink-0"
          >
            Saqlash
          </button>
        </div>
      </section>

      {/* Appearance */}
      <section
        className="rounded-[24px] p-6 border space-y-5
          bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
          dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
      >
        <h3 className="text-base font-bold text-[#171230] dark:text-white">
          Ko‘rinish va animatsiyalar
        </h3>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#171230] dark:text-white">
              Mavzu rejimi
            </div>
            <div className="text-xs text-[#645B85] dark:text-violet-200/65">
              Hozir: {theme === 'dark' ? 'Tungi rejim (Dark Mode)' : 'Yorug‘ rejim (Light Mode)'}
            </div>
          </div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>

        <div className="pt-4 border-t border-violet-200/60 dark:border-white/10 flex items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171230] dark:text-white">
              <Sparkles className="w-4 h-4 text-fuchsia-500 dark:text-amber-300" />
              Konfetti animatsiyalari
            </div>
            <div className="text-xs text-[#645B85] dark:text-violet-200/65">
              Tadbir yaratilganda va bayram kunida tabrik effektlari
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.enableConfetti}
            onClick={() =>
              onUpdateSettings({ enableConfetti: !settings.enableConfetti })
            }
            className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
              settings.enableConfetti
                ? 'bg-violet-600'
                : 'bg-slate-300 dark:bg-white/15'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                settings.enableConfetti ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Data backup */}
      <section
        className="rounded-[24px] p-6 border space-y-4
          bg-white/95 border-violet-200/80 shadow-md shadow-violet-950/5
          dark:bg-[#191333]/95 dark:border-white/10 dark:shadow-lg dark:shadow-black/30"
      >
        <div>
          <h3 className="text-base font-bold text-[#171230] dark:text-white">
            Ma’lumotlar boshqaruvi
          </h3>
          <p className="text-xs text-[#645B85] dark:text-violet-200/65 mt-0.5">
            Hozirda LocalStorage’da {events.length} ta tadbir saqlangan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors active:scale-95
              bg-violet-50 border-violet-200 text-violet-700 hover:bg-violet-100
              dark:bg-white/6 dark:border-white/15 dark:text-white dark:hover:bg-white/12"
          >
            <Download className="w-4 h-4" />
            JSON eksport
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors active:scale-95
              bg-violet-50 border-violet-200 text-violet-700 hover:bg-violet-100
              dark:bg-white/6 dark:border-white/15 dark:text-white dark:hover:bg-white/12"
          >
            <Upload className="w-4 h-4" />
            JSON import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors
                border-rose-300/70 text-rose-600 hover:bg-rose-500/10
                dark:border-rose-400/25 dark:text-rose-300"
            >
              <RotateCcw className="w-4 h-4" />
              Namuna ma’lumotlarga qaytarish
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetSample();
                  setConfirmReset(false);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 cursor-pointer active:scale-95"
              >
                Tasdiqlash
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-violet-100 text-[#342A5B] dark:bg-white/10 dark:text-white cursor-pointer"
              >
                Bekor
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
