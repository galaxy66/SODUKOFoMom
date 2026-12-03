import React, { useRef, useState } from 'react';
import { Check, Globe, ImagePlus, Palette, Smartphone, Trash2, Volume2 } from 'lucide-react';
import { LANGUAGE_OPTIONS, type Translations } from '../i18n/translations';
import type { ThemeId, UserPreferences } from '../types/sudoku';
import { PWAInstallButton } from './PWAInstallButton';

interface ThemeSettingsViewProps {
  preferences: UserPreferences;
  customBgUrl: string | null;
  t: Translations;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onUploadBackground: (file: File) => Promise<void>;
  onClearBackground: () => Promise<void>;
}

const THEME_SWATCHES: Record<ThemeId, [string, string, string]> = {
  'minimal-light': ['#F8FAFC', '#FFFFFF', '#2563EB'],
  'minimal-dark': ['#0F172A', '#1E293B', '#60A5FA'],
  playful: ['#FFFDF7', '#ECFDF5', '#F97316'],
};

const THEME_IDS: ThemeId[] = ['minimal-light', 'minimal-dark', 'playful'];

export const ThemeSettingsView: React.FC<ThemeSettingsViewProps> = ({
  preferences,
  customBgUrl,
  t,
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
          {t.themes.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.themes.subtitle}
        </p>
      </div>

      {/* Language Selector */}
      <section className={`p-5 space-y-4 ${cardClass}`}>
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <div>
            <h2 className="font-display text-base font-semibold">
              {t.themes.languageSectionTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.themes.languageSectionDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {LANGUAGE_OPTIONS.map((lang) => {
            const active = preferences.language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onUpdatePreferences({ language: lang.code })}
                className={`flex items-center justify-between gap-3 p-4 rounded-xl border text-start transition-all cursor-pointer ${
                  active
                    ? isPlayful
                      ? 'border-orange-500 ring-2 ring-orange-500/20 bg-orange-50/40'
                      : 'border-blue-600 dark:border-blue-400 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <p className="font-display text-base font-semibold">{lang.nativeLabel}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {lang.label}
                  </p>
                </div>
                {active && (
                  <Check
                    className={`w-4 h-4 shrink-0 ${
                      isPlayful ? 'text-orange-600' : 'text-blue-600 dark:text-blue-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Theme Selector */}
      <section className={`p-5 space-y-4 ${cardClass}`}>
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <h2 className="font-display text-base font-semibold">{t.themes.colorTheme}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_IDS.map((id) => {
            const active = preferences.theme === id;
            const copy = t.themes.themeItems[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdatePreferences({ theme: id })}
                className={`text-start p-4 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? isPlayful
                      ? 'border-orange-500 ring-2 ring-orange-500/20 bg-orange-50/40'
                      : 'border-blue-600 dark:border-blue-400 ring-2 ring-blue-500/20 bg-blue-50/40 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {THEME_SWATCHES[id].map((hex) => (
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
                <p className="font-display text-sm font-semibold mt-3">{copy.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {copy.description}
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
            <h2 className="font-display text-base font-semibold">{t.themes.customBgTitle}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.themes.customBgDesc}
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
              <span>
                {uploading
                  ? t.themes.saving
                  : customBgUrl
                  ? t.themes.changeImage
                  : t.themes.uploadImage}
              </span>
            </button>

            {customBgUrl && (
              <button
                type="button"
                onClick={onClearBackground}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t.themes.remove}</span>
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
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-slate-950"
                style={{ opacity: preferences.bgDim / 100 }}
              />
              <span className="absolute bottom-2 start-2.5 text-xs font-medium text-white">
                {t.themes.scrimPreview}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>{t.themes.scrimContrast}</span>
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
                {t.themes.scrimHint}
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
            <h2 className="font-display text-base font-semibold">{t.themes.gameplayPrefs}</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">{t.themes.highlightConflictsTitle}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.themes.highlightConflictsDesc}
                </p>
              </div>
              <button
                type="button"
                dir="ltr"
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
                <p className="text-sm font-medium">{t.themes.soundTitle}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.themes.soundDesc}
                </p>
              </div>
              <button
                type="button"
                dir="ltr"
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
              <h2 className="font-display text-base font-semibold">{t.themes.pwaTitle}</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {t.themes.pwaDesc}
            </p>
          </div>
          <div>
            <PWAInstallButton theme={preferences.theme} t={t} variant="card" />
          </div>
        </section>
      </div>
    </div>
  );
};
