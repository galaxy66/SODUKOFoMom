import React, { useRef, useState } from 'react';
import { Check, Globe, ImagePlus, Palette, Pipette, RotateCcw, Smartphone, Trash2, Volume2 } from 'lucide-react';
import { LANGUAGE_OPTIONS, type Translations } from '../i18n/translations';
import type { ThemeId, UserPreferences } from '../types/sudoku';
import {
  DEFAULT_THEME_ACCENTS,
  PRESET_ACCENT_COLORS,
  getEffectiveAccent,
} from '../utils/themeColor';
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
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          {t.themes.title}
        </h1>
        <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">
          {t.themes.subtitle}
        </p>
      </div>

      {/* Language Selector */}
      <section className={`p-5 space-y-4 ${cardClass}`}>
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-slate-500 dark:text-slate-400" />
          <div>
            <h2 className="font-display text-lg font-semibold">
              {t.themes.languageSectionTitle}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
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
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent-ring)] bg-[var(--accent-soft)]'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <p className="font-display text-lg font-semibold">{lang.nativeLabel}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {lang.label}
                  </p>
                </div>
                {active && (
                  <Check className="w-5 h-5 shrink-0 text-[var(--accent)]" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Theme Selector */}
      <section className={`p-5 space-y-4 ${cardClass}`}>
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-slate-500 dark:text-slate-400" />
          <h2 className="font-display text-lg font-semibold">{t.themes.colorTheme}</h2>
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
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent-ring)] bg-[var(--accent-soft)]'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {THEME_SWATCHES[id].map((hex, i) => (
                      <span
                        key={hex}
                        className="w-5 h-5 rounded-full border border-black/10"
                        style={{
                          backgroundColor:
                            i === 2 && active && preferences.accentColor
                              ? preferences.accentColor
                              : hex,
                        }}
                      />
                    ))}
                  </div>
                  {active && <Check className="w-5 h-5 text-[var(--accent)]" />}
                </div>
                <p className="font-display text-base font-semibold mt-3">{copy.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {copy.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* User Custom Theme Accent Color Picker */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold">
                {t.themes.accentTitle}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.themes.accentDesc}
              </p>
            </div>
            {preferences.accentColor && (
              <button
                type="button"
                onClick={() => onUpdatePreferences({ accentColor: null })}
                aria-label={t.themes.resetColor}
                title={t.themes.resetColor}
                className="min-h-[40px] min-w-[40px] px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">{t.themes.resetColor}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {PRESET_ACCENT_COLORS.map((hex) => {
              const current = getEffectiveAccent(preferences.theme, preferences.accentColor);
              const selected = current === hex;
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onUpdatePreferences({ accentColor: hex })}
                  aria-label={hex}
                  title={hex}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-transform active:scale-95 cursor-pointer ${
                    selected
                      ? 'border-slate-900 dark:border-white scale-105 shadow-sm'
                      : 'border-black/15 dark:border-white/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                >
                  {selected && (
                    <Check
                      className="w-4 h-4"
                      style={{ color: 'var(--accent-fg)' }}
                    />
                  )}
                </button>
              );
            })}

            <label
              className="relative inline-flex items-center justify-center gap-2 min-h-[42px] min-w-[42px] px-3 md:px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer overflow-hidden"
              title={t.themes.customColor}
            >
              <span
                className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                style={{
                  backgroundColor: getEffectiveAccent(
                    preferences.theme,
                    preferences.accentColor
                  ),
                }}
              />
              <Pipette className="w-4 h-4 opacity-75 shrink-0" />
              <span className="hidden md:inline text-sm font-medium">
                {t.themes.customColor}
              </span>
              <span className="hidden md:inline font-mono-num text-xs opacity-65">
                {preferences.accentColor ?? DEFAULT_THEME_ACCENTS[preferences.theme]}
              </span>
              <input
                type="color"
                aria-label={t.themes.customColor}
                value={getEffectiveAccent(preferences.theme, preferences.accentColor)}
                onChange={(e) =>
                  onUpdatePreferences({ accentColor: e.target.value.toUpperCase() })
                }
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              />
            </label>
          </div>
        </div>
      </section>

      {/* Custom Background Uploader */}
      <section className={`p-5 space-y-4 ${cardClass}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">{t.themes.customBgTitle}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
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
              aria-label={
                uploading
                  ? t.themes.saving
                  : customBgUrl
                  ? t.themes.changeImage
                  : t.themes.uploadImage
              }
              title={
                uploading
                  ? t.themes.saving
                  : customBgUrl
                  ? t.themes.changeImage
                  : t.themes.uploadImage
              }
              className="min-h-[44px] min-w-[44px] px-3 md:px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50 bg-[var(--accent)] text-[var(--accent-fg)]"
            >
              <ImagePlus className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">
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
                aria-label={t.themes.remove}
                title={t.themes.remove}
                className="min-h-[44px] min-w-[44px] px-3 md:px-3.5 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">{t.themes.remove}</span>
              </button>
            )}
          </div>
        </div>

        {uploadError && (
          <p className="text-sm text-rose-600 dark:text-rose-400">{uploadError}</p>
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
              <span className="absolute bottom-2 start-2.5 text-sm font-medium text-white">
                {t.themes.scrimPreview}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-medium">
                <span>{t.themes.scrimContrast}</span>
                <span className="font-mono-num">{preferences.bgDim}%</span>
              </div>
              <input
                type="range"
                min={30}
                max={85}
                value={preferences.bgDim}
                onChange={(e) => onUpdatePreferences({ bgDim: Number(e.target.value) })}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
              <p className="text-sm text-slate-500 dark:text-slate-400">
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
            <Volume2 className="w-5 h-5 text-slate-500 dark:text-slate-400" />
            <h2 className="font-display text-lg font-semibold">{t.themes.gameplayPrefs}</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-base font-medium">{t.themes.highlightConflictsTitle}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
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
                    ? 'bg-[var(--accent)]'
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
                <p className="text-base font-medium">{t.themes.soundTitle}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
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
                    ? 'bg-[var(--accent)]'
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
              <Smartphone className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              <h2 className="font-display text-lg font-semibold">{t.themes.pwaTitle}</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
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
