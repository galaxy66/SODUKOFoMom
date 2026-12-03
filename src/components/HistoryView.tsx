import React from 'react';
import { Calendar, CheckCircle2, Flame, Play, TrendingUp } from 'lucide-react';
import { formatDuration, getDailyPuzzleConfig } from '../engine/sudokuEngine';
import type { Translations } from '../i18n/translations';
import type { GameHistoryEntry, StreakState, ThemeId } from '../types/sudoku';

interface HistoryViewProps {
  history: GameHistoryEntry[];
  streak: StreakState;
  adaptiveDifficulty: boolean;
  dailyCompletedToday: boolean;
  theme: ThemeId;
  t: Translations;
  onToggleAdaptive: () => void;
  onPlayDaily: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  streak,
  adaptiveDifficulty,
  dailyCompletedToday,
  theme,
  t,
  onToggleAdaptive,
  onPlayDaily,
}) => {
  const isPlayful = theme === 'playful';
  const dailyCfg = getDailyPuzzleConfig();

  const fastestMs =
    history.length > 0 ? Math.min(...history.map((h) => h.timeMs)) : null;

  const avgUndo =
    history.length > 0
      ? (history.reduce((s, h) => s + h.undoCount, 0) / history.length).toFixed(1)
      : '—';

  const cardClass = isPlayful
    ? 'bg-white/95 border border-teal-200/80 rounded-2xl'
    : 'bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {t.history.title}
          </h1>
          <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">
            {t.history.subtitle}
          </p>
        </div>
      </div>

      {/* 4-column unboxed stat strip */}
      <div className={`grid grid-cols-2 sm:grid-cols-4 gap-6 p-5 ${cardClass}`}>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.history.currentStreak}</p>
          <p className="font-mono-num text-3xl font-bold mt-1 flex items-center gap-1.5">
            <Flame className="w-6 h-6 text-orange-500 shrink-0" />
            <span>{streak.currentStreak}d</span>
          </p>
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.history.bestStreak}</p>
          <p className="font-mono-num text-3xl font-bold mt-1">{streak.bestStreak}d</p>
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.history.puzzlesSolved}</p>
          <p className="font-mono-num text-3xl font-bold mt-1">{history.length}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.history.fastestSolve}</p>
          <p className="font-mono-num text-3xl font-bold mt-1">
            {fastestMs !== null ? formatDuration(fastestMs) : '—'}
          </p>
        </div>
      </div>

      {/* Daily Challenge & Adaptive Difficulty Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`p-5 flex items-center justify-between gap-4 ${cardClass}`}>
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="w-4 h-4" />
              <span>
                {t.history.dailySeed} · <span className="font-mono-num">{dailyCfg.dateKey}</span>
              </span>
            </div>
            <h2 className="font-display text-xl font-semibold mt-1">
              {t.history.todaysDaily(t.difficulty[dailyCfg.difficulty])}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {dailyCompletedToday ? t.history.dailyDoneDesc : t.history.dailyReadyDesc}
            </p>
          </div>
          {dailyCompletedToday ? (
            <div className="flex items-center gap-1.5 text-base font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
              <span>{t.history.done}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onPlayDaily}
              className={`min-h-[46px] px-5 py-2.5 rounded-xl text-base font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                isPlayful
                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white dark:text-slate-950'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.history.play}</span>
            </button>
          )}
        </div>

        <div className={`p-5 flex items-center justify-between gap-4 ${cardClass}`}>
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              <TrendingUp className="w-4 h-4" />
              <span>{t.history.flowCalibration}</span>
            </div>
            <h2 className="font-display text-xl font-semibold mt-1">
              {t.history.adaptiveTitle}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {t.history.adaptiveDesc(avgUndo)}
            </p>
          </div>
          <button
            type="button"
            dir="ltr"
            role="switch"
            aria-checked={adaptiveDifficulty}
            onClick={onToggleAdaptive}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              adaptiveDifficulty
                ? isPlayful
                  ? 'bg-orange-500'
                  : 'bg-blue-600 dark:bg-blue-500'
                : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                adaptiveDifficulty ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Solved History Table */}
      <div className={`overflow-hidden ${cardClass}`}>
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">{t.history.recentSolves}</h2>
          <span className="text-sm text-slate-500 dark:text-slate-400 font-mono-num">
            {t.history.totalCount(history.length)}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="p-10 text-center text-base text-slate-500 dark:text-slate-400">
            {t.history.emptyState}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-base">
              <thead>
                <tr className="border-b border-slate-200/70 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5 font-medium text-start">{t.history.colMode}</th>
                  <th className="py-3 px-4 font-medium text-start">{t.history.colSeed}</th>
                  <th className="py-3 px-4 font-medium text-start">{t.history.colTime}</th>
                  <th className="py-3 px-4 font-medium text-start">{t.history.colUndos}</th>
                  <th className="py-3 px-5 font-medium text-end">{t.history.colDate}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {history.slice(0, 50).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-5 font-medium whitespace-nowrap">
                      {item.isDaily
                        ? `${t.nav.daily} · ${t.difficulty[item.difficulty]}`
                        : t.difficulty[item.difficulty]}
                    </td>
                    <td className="py-3.5 px-4 font-mono-num text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.seed}
                    </td>
                    <td className="py-3.5 px-4 font-mono-num font-semibold whitespace-nowrap">
                      {formatDuration(item.timeMs)}
                    </td>
                    <td className="py-3.5 px-4 font-mono-num text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.undoCount}
                    </td>
                    <td className="py-3.5 px-5 font-mono-num text-sm text-slate-500 dark:text-slate-400 text-end whitespace-nowrap">
                      {item.dateKey}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
