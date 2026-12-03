import React, { useRef, useState } from 'react';
import { Check, ImagePlus, Palette, Smartphone, Trash2, Volume2 } from 'lucide-react';
import type { ThemeId, UserPreferences } from '../types/sudoku';
import { PWAInstallButton } from './PWAInstallButton';

interface ThemeSettingsViewProps {
  preferences: UserPreferences;
  customBgUrl: string | null;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onUploadBackground: (file: File) => Promise<void>;
  onClearBackground: () => Promise<void>;
}

const THEME_OPTIONS: Array<{
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string];
}> = [
  {
    id: 'minimal-light',
    name: 'Minimalist Light',
    description: 'Clean warm-slate paper surface for focused daylight practice.',
    swatches: ['#F8FAFC', '#FFFFFF', '#2563EB'],
  },
  {
    id: 'minimal-dark',
    name: 'Minimalist Dark',
    description: 'Low-glare deep slate canvas ideal for evening concentration.',
    swatches: ['#0F172A', '#1E293B', '#60A5FA'],
  },
  {
    id: 'playful',
    name: 'Playful Color',
    description: 'Sunlit ivory with upbeat coral and mint accents.',
    swatches: ['#FFFDF7', '#ECFDF5', '#F97316'],
  },
];

export const ThemeSettingsView: React.FC<ThemeSettingsViewProps> = ({
  preferences,
  customBgUrl,
  onUpdatePreferences,
  onUploadBackground,
  onClearBackground,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const isPlayful = preferences.theme === 'playful';
  const cardClass = isPlayful
    ? 'bg-white/95 border border-teal-200/80 rounded-2xl'
    : 'bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      await onUploadBackground(file);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          Themes, Backdrop & App Install
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize your focus palette, upload an offline wallpaper, or install MindGrid to your home screen.
        </p>
      </div>

      {/* Theme Selector */}
      <section className={`p-5 space-y-4 ${cardClass}`}>
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <h2 className="font-display text-base font-semibold">Color Theme</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_OPTIONS.map((opt) => {
            const active = preferences.theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdatePreferences({ theme: opt.id })}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? isPlayful
                      ? 'border-orange-500 ring-2 ring-orange-500/20 bg-orange-50/40'
                      : 'border-blue-600 dark:border-blue-400 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {opt.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-4 h-4 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active && (
                    <Check
                      className={`w-4 h-4 ${
                        isPlayful ? 'text-orange-600' : 'text-blue-600 dark:text-blue-400'
                      }`}
                    />
                  )}
                </div>
                <p className="font-display text-sm font-semibold mt-3">{opt.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom Background Uploader */}
      <section className={`p-5 space-y-4 ${cardClass}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold">Custom Board Background</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Compressed and saved locally in IndexedDB — works completely offline.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50 ${
                isPlayful
                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white dark:text-slate-950'
              }`}
            >
              <ImagePlus className="w-4 h-4" />
              <span>{uploading ? 'Saving...' : customBgUrl ? 'Change Image' : 'Upload Image'}</span>
            </button>

            {customBgUrl && (
              <button
                type="button"
                onClick={onClearBackground}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        {uploadError && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{uploadError}</p>
        )}

        {customBgUrl && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-800 items-center">
            <div className="h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 relative">
              <img
                src={customBgUrl}
                alt="Custom uploaded backdrop preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-slate-950"
                style={{ opacity: preferences.bgDim / 100 }}
              />
              <span className="absolute bottom-2 left-2.5 text-xs font-medium text-white">
                Scrim preview
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>Backdrop Scrim Contrast</span>
                <span className="font-mono-num">{preferences.bgDim}%</span>
              </div>
              <input
                type="range"
                min={30}
                max={85}
                value={preferences.bgDim}
                onChange={(e) => onUpdatePreferences({ bgDim: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Adjust dimness so board numerals remain sharp over bright photos.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Gameplay Assists & PWA Install */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className={`p-5 space-y-4 ${cardClass}`}>
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <h2 className="font-display text-base font-semibold">Gameplay Preferences</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Highlight Rule Conflicts</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Flag duplicate digits in a row, column, or 3x3 box.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.highlightConflicts}
                onClick={() =>
                  onUpdatePreferences({ highlightConflicts: !preferences.highlightConflicts })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  preferences.highlightConflicts
                    ? isPlayful
                      ? 'bg-orange-500'
                      : 'bg-blue-600 dark:bg-blue-500'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    preferences.highlightConflicts ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200/60 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium">Subtle Sound Effects</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Soft chimes on placement, undo, and puzzle victory.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.soundEnabled}
                onClick={() =>
                  onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  preferences.soundEnabled
                    ? isPlayful
                      ? 'bg-orange-500'
                      : 'bg-blue-600 dark:bg-blue-500'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    preferences.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        <section className={`p-5 flex flex-col justify-between gap-4 ${cardClass}`}>
          <div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <h2 className="font-display text-base font-semibold">Offline Android PWA</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Install MindGrid to your Android home screen for full-screen standalone play with cached puzzles and zero internet required.
            </p>
          </div>
          <div>
            <PWAInstallButton theme={preferences.theme} variant="card" />
          </div>
        </section>
      </div>
    </div>
  );
};
