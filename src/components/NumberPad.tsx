import React from 'react';
import { Eraser, Pencil, RotateCcw, Undo2 } from 'lucide-react';
import type { ThemeId } from '../types/sudoku';

interface NumberPadProps {
  board: number[];
  notesMode: boolean;
  canUndo: boolean;
  undoCount: number;
  disabled: boolean;
  theme: ThemeId;
  onDigit: (digit: number) => void;
  onErase: () => void;
  onUndo: () => void;
  onToggleNotes: () => void;
  onRestartBoard: () => void;
}

export const NumberPad: React.FC<NumberPadProps> = ({
  board,
  notesMode,
  canUndo,
  undoCount,
  disabled,
  theme,
  onDigit,
  onErase,
  onUndo,
  onToggleNotes,
  onRestartBoard,
}) => {
  const isPlayful = theme === 'playful';

  // Count how many times each digit 1..9 appears on the board
  const digitCounts = new Array<number>(10).fill(0);
  for (const val of board) {
    if (val >= 1 && val <= 9) digitCounts[val]++;
  }

  const actionBtnBase = isPlayful
    ? 'bg-white hover:bg-sky-50 text-slate-800 border border-teal-200/80'
    : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800';

  const notesActiveClass = isPlayful
    ? 'bg-teal-600 text-white border-teal-600 hover:bg-teal-700'
    : 'bg-blue-600 dark:bg-blue-500 text-white dark:text-slate-950 border-blue-600 dark:border-blue-500';

  return (
    <div className="w-full max-w-[460px] mx-auto space-y-3">
      {/* Action Bar */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={disabled || !canUndo}
          className={`flex flex-col items-center justify-center min-h-[48px] py-1.5 px-2 rounded-xl text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${actionBtnBase}`}
        >
          <Undo2 className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">
            Undo{undoCount > 0 ? ` (${undoCount})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={onErase}
          disabled={disabled}
          className={`flex flex-col items-center justify-center min-h-[48px] py-1.5 px-2 rounded-xl text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${actionBtnBase}`}
        >
          <Eraser className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">Erase</span>
        </button>

        <button
          type="button"
          onClick={onToggleNotes}
          disabled={disabled}
          aria-pressed={notesMode}
          className={`flex flex-col items-center justify-center min-h-[48px] py-1.5 px-2 rounded-xl text-xs font-medium transition-colors border disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${
            notesMode ? notesActiveClass : actionBtnBase
          }`}
        >
          <Pencil className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">
            Notes {notesMode ? 'On' : 'Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={onRestartBoard}
          disabled={disabled}
          title="Clear your entries and restart this puzzle"
          className={`flex flex-col items-center justify-center min-h-[48px] py-1.5 px-2 rounded-xl text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${actionBtnBase}`}
        >
          <RotateCcw className="w-4 h-4 mb-0.5" />
          <span className="whitespace-nowrap">Reset</span>
        </button>
      </div>

      {/* Tactile Digit Keypad: 5-col on mobile (>=56x48px hitbox), 3-col on desktop */}
      <div className="grid grid-cols-5 lg:grid-cols-3 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const remaining = Math.max(0, 9 - digitCounts[num]);
          const completed = remaining === 0;
          return (
            <button
              key={num}
              type="button"
              disabled={disabled}
              onClick={() => onDigit(num)}
              className={`flex flex-col items-center justify-center min-h-[50px] lg:min-h-[54px] rounded-xl border transition-transform active:scale-[0.97] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isPlayful
                  ? completed
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-700/60'
                    : 'bg-white hover:bg-orange-50 border-teal-200/80 text-slate-900 shadow-xs'
                  : completed
                  ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              }`}
            >
              <span className="font-mono-num text-xl font-semibold leading-none">
                {num}
              </span>
              <span className="font-mono-num text-[10px] mt-0.5 opacity-60 leading-none">
                {completed ? 'done' : `${remaining} left`}
              </span>
            </button>
          );
        })}

        {/* 10th slot on mobile 5-col grid fills row 2 cleanly with quick Notes toggle or Erase */}
        <button
          type="button"
          onClick={onErase}
          disabled={disabled}
          aria-label="Clear cell"
          className={`lg:hidden flex flex-col items-center justify-center min-h-[50px] rounded-xl border transition-transform active:scale-[0.97] cursor-pointer disabled:opacity-40 ${actionBtnBase}`}
        >
          <Eraser className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 opacity-70 leading-none">Clear</span>
        </button>
      </div>
    </div>
  );
};
