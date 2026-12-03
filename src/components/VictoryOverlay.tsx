import React from 'react';
import { ArrowRight, Calendar, Flame, Sparkles, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { DIFFICULTY_LABELS, formatDuration } from '../engine/sudokuEngine';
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
  onNextPuzzle,
  onPlayDaily,
  onInspectBoard,
}) => {
  const isPlayful = theme === 'playful';
  const nextDiff =
    adaptiveResult && adaptiveResult.direction !== 'same'
      ? adaptiveResult.nextDifficulty
      : difficulty;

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
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isDaily ? 'Daily Challenge' : DIFFICULTY_LABELS[difficulty]} · Seed {seed}
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight">
                Puzzle Solved
              </h2>
            </div>
          </div>
        </div>

        {/* Unboxed KPI Grid */}
        <div className="mt-6 grid grid-cols-3 gap-4 py-4 border-y border-slate-200/80 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Solve Time</p>
            <p className="font-mono-num text-xl font-bold mt-0.5">
              {formatDuration(timeMs)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Undos Used</p>
            <p className="font-mono-num text-xl font-bold mt-0.5">{undoCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily Streak</p>
            <p className="font-mono-num text-xl font-bold mt-0.5 inline-flex items-center gap-1">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>{streak.currentStreak}d</span>
            </p>
          </div>
        </div>

        {adaptiveResult?.reason && (
          <p
            className={`mt-4 text-xs font-medium px-3 py-2 rounded-xl ${
              isPlayful
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-900'
            }`}
          >
            Adaptive Difficulty: {adaptiveResult.reason}
          </p>
        )}

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={() => onNextPuzzle(nextDiff)}
            className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer ${
              isPlayful
                ? 'bg-orange-500 hover:bg-orange-600 text-white'
                : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white dark:text-slate-950'
            }`}
          >
            <span>Next Puzzle ({DIFFICULTY_LABELS[nextDiff]})</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {!isDaily && !dailyCompletedToday && (
            <button
              type="button"
              onClick={onPlayDaily}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Play Today&apos;s Daily Puzzle</span>
            </button>
          )}

          <button
            type="button"
            onClick={onInspectBoard}
            className="w-full min-h-[40px] px-4 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            View Completed Board
          </button>
        </div>
      </motion.div>
    </div>
  );
};
