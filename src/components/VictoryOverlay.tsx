import React from 'react';
import { ArrowRight, Calendar, Eye, Flame, Sparkles, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { formatDuration } from '../engine/sudokuEngine';
import type { Translations } from '../i18n/translations';
import type { AdaptiveResult, Difficulty, StreakState, ThemeId } from '../types/sudoku';

interface VictoryOverlayProps {
  difficulty: Difficulty;
  seed: string;
  isDaily: boolean;
  timeMs: number;
  undoCount: number;
  streak: StreakState;
  adaptiveResult: AdaptiveResult | null;
  dailyCompletedToday: boolean;
  theme: ThemeId;
  t: Translations;
  onNextPuzzle: (nextDifficulty?: Difficulty) => void;
  onPlayDaily: () => void;
  onInspectBoard: () => void;
}

export const VictoryOverlay: React.FC<VictoryOverlayProps> = ({
  difficulty,
  seed,
  isDaily,
  timeMs,
  undoCount,
  streak,
  adaptiveResult,
  dailyCompletedToday,
  theme,
  t,
  onNextPuzzle,
  onPlayDaily,
  onInspectBoard,
}) => {
  const isPlayful = theme === 'playful';
  const nextDiff =
    adaptiveResult && adaptiveResult.direction !== 'same'
      ? adaptiveResult.nextDifficulty
      : difficulty;

  const adaptiveNotice =
    adaptiveResult && adaptiveResult.direction === 'up'
      ? t.victory.adaptiveUp(t.difficulty[adaptiveResult.nextDifficulty])
      : adaptiveResult && adaptiveResult.direction === 'down'
      ? t.victory.adaptiveDown(t.difficulty[adaptiveResult.nextDifficulty])
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border ${
          isPlayful
            ? 'bg-[#FFFDF7] border-orange-200 text-slate-900'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isPlayful
                  ? 'bg-orange-100 text-orange-600'
                  : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {isPlayful ? <Sparkles className="w-6 h-6" /> : <Trophy className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {isDaily ? t.victory.dailyChallenge : t.difficulty[difficulty]} · {t.victory.seed}{' '}
                <span className="font-mono-num">{seed}</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {t.victory.puzzleSolved}
              </h2>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 py-4 border-y border-slate-200/80 dark:border-slate-800">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.victory.solveTime}</p>
            <p className="font-mono-num text-2xl font-bold mt-0.5">
              {formatDuration(timeMs)}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.victory.undosUsed}</p>
            <p className="font-mono-num text-2xl font-bold mt-0.5">{undoCount}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.victory.dailyStreak}</p>
            <p className="font-mono-num text-2xl font-bold mt-0.5 inline-flex items-center gap-1">
              <Flame className="w-5 h-5 text-orange-500" />
              <span>{streak.currentStreak}d</span>
            </p>
          </div>
        </div>

        {adaptiveNotice && (
          <p
            className={`mt-4 text-sm font-medium px-3.5 py-2.5 rounded-xl ${
              isPlayful
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-900'
            }`}
          >
            {t.victory.adaptivePrefix}: {adaptiveNotice}
          </p>
        )}

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={() => onNextPuzzle(nextDiff)}
            aria-label={t.victory.nextPuzzleBtn(t.difficulty[nextDiff])}
            title={t.victory.nextPuzzleBtn(t.difficulty[nextDiff])}
            className="w-full min-h-[50px] px-5 py-3 rounded-xl font-semibold text-base flex items-center justify-center gap-2 bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-all active:scale-[0.98] cursor-pointer"
          >
            <span className="hidden md:inline">
              {t.victory.nextPuzzleBtn(t.difficulty[nextDiff])}
            </span>
            <ArrowRight className="w-5 h-5 md:w-4 md:h-4 rtl:rotate-180 shrink-0" />
          </button>

          {!isDaily && !dailyCompletedToday && (
            <button
              type="button"
              onClick={onPlayDaily}
              aria-label={t.victory.playDailyToday}
              title={t.victory.playDailyToday}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl text-base font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Calendar className="w-5 h-5 md:w-4 md:h-4 shrink-0" />
              <span className="hidden md:inline">{t.victory.playDailyToday}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onInspectBoard}
            aria-label={t.victory.viewBoard}
            title={t.victory.viewBoard}
            className="w-full min-h-[42px] px-4 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Eye className="w-5 h-5 md:w-4 md:h-4 shrink-0" />
            <span className="hidden md:inline">{t.victory.viewBoard}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
