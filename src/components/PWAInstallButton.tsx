import React, { useState } from 'react';
import { Check, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Translations } from '../i18n/translations';
import type { ThemeId } from '../types/sudoku';

interface PWAInstallButtonProps {
  theme: ThemeId;
  t: Translations;
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  theme,
  t,
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
          <Check className="w-4 h-4 shrink-0" />
          <span>{t.pwa.installed}</span>
        </div>
      );
    }
    return null;
  }

  const primaryBtnClass =
    'bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label={t.pwa.installApp}
        title={t.pwa.installApp}
        className={`inline-flex items-center justify-center gap-2 min-h-[40px] min-w-[40px] px-2.5 md:px-4 py-2 text-sm font-semibold rounded-xl transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${primaryBtnClass}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden md:inline">{t.pwa.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          aria-label={t.pwa.installIOS}
          title={t.pwa.installIOS}
          className={`inline-flex items-center justify-center gap-2 min-h-[40px] min-w-[40px] px-2.5 md:px-4 py-2 text-sm font-semibold rounded-xl transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${primaryBtnClass}`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">{t.pwa.installIOS}</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {t.pwa.iosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label={t.pwa.close}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-semibold text-[var(--accent)]">1.</span>
                  <span>{t.pwa.iosStep1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-num font-semibold text-[var(--accent)]">2.</span>
                  <span>{t.pwa.iosStep2}</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                {t.pwa.gotIt}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          aria-label={t.pwa.howToAndroid}
          title={t.pwa.howToAndroid}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 md:px-4 py-2 text-sm font-medium rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">{t.pwa.howToAndroid}</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {t.pwa.androidTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label={t.pwa.close}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.pwa.androidDesc}
              </p>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold"
              >
                {t.pwa.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
