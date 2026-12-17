import React from 'react';
import { Eraser, Pencil, RotateCcw, Undo2 } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { ThemeId } from '../types/sudoku';

interface NumberPadProps {
  board: number[];
  notesMode: boolean;
  canUndo: boolean;
  undoCount: number;
  disabled: boolean;
  theme: ThemeId;
  t: Translations;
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
  t,
  onDigit,
  onErase,
  onUndo,
  onToggleNotes,
  onRestartBoard,
}) => {
  const isPlayful = theme === 'playful';

  const digitCounts = new Array<number>(10).fill(0);
  for (const val of board) {
    if (val >= 1 && val <= 9) digitCounts[val]++;
  }

  const actionBtnBase = isPlayful
    ? 'bg-white hover:bg-sky-50 text-slate-800 border border-teal-200/80'
    : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800';

  const notesActiveClass =
    'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] hover:opacity-90';

  const undoLabel = `${t.keypad.undo}${undoCount > 0 ? ` (${undoCount})` : ''}`;
  const notesLabel = `${t.keypad.notes} ${notesMode ? t.keypad.on : t.keypad.off}`;

  return (
    <div className="w-full max-w-[500px] mx-auto space-y-3.5">
      {/* Action Bar */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={disabled || !canUndo}
          aria-label={undoLabel}
          title={undoLabel}
          className={`flex flex-col items-center justify-center min-h-[54px] py-2 px-2 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${actionBtnBase}`}
        >
          <Undo2 className="w-5 h-5 md:mb-0.5" />
          <span className="hidden md:inline whitespace-nowrap">{undoLabel}</span>
        </button>

        <button
          type="button"
          onClick={onErase}
          disabled={disabled}
          aria-label={t.keypad.erase}
          title={t.keypad.erase}
          className={`flex flex-col items-center justify-center min-h-[54px] py-2 px-2 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${actionBtnBase}`}
        >
          <Eraser className="w-5 h-5 md:mb-0.5" />
          <span className="hidden md:inline whitespace-nowrap">{t.keypad.erase}</span>
        </button>

        <button
          type="button"
          onClick={onToggleNotes}
          disabled={disabled}
          aria-pressed={notesMode}
          aria-label={notesLabel}
          title={notesLabel}
          className={`flex flex-col items-center justify-center min-h-[54px] py-2 px-2 rounded-xl text-sm font-semibold transition-colors border disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${
            notesMode ? notesActiveClass : actionBtnBase
          }`}
        >
          <Pencil className="w-5 h-5 md:mb-0.5" />
          <span className="hidden md:inline whitespace-nowrap">{notesLabel}</span>
        </button>

        <button
          type="button"
          onClick={onRestartBoard}
          disabled={disabled}
          aria-label={t.keypad.reset}
          title={t.keypad.reset}
          className={`flex flex-col items-center justify-center min-h-[54px] py-2 px-2 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${actionBtnBase}`}
        >
          <RotateCcw className="w-5 h-5 md:mb-0.5" />
          <span className="hidden md:inline whitespace-nowrap">{t.keypad.reset}</span>
        </button>
      </div>

      {/* Tactile Digit Keypad: LTR order 1..9 */}
      <div dir="ltr" className="grid grid-cols-5 lg:grid-cols-3 gap-2.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const remaining = Math.max(0, 9 - digitCounts[num]);
          const completed = remaining === 0;
          return (
            <button
              key={num}
              type="button"
              disabled={disabled}
              onClick={() => onDigit(num)}
              className={`flex flex-col items-center justify-center min-h-[56px] lg:min-h-[62px] rounded-xl border transition-transform active:scale-[0.97] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isPlayful
                  ? completed
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-700/60'
                    : 'bg-white hover:bg-orange-50 border-teal-200/80 text-slate-900 shadow-xs'
                  : completed
                  ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              }`}
            >
              <span className="font-mono-num text-2xl sm:text-3xl font-bold leading-none">
                {num}
              </span>
              <span className="font-mono-num text-xs mt-1 opacity-70 leading-none">
                {completed ? t.keypad.done : `${remaining} ${t.keypad.left}`}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onErase}
          disabled={disabled}
          aria-label={t.keypad.erase}
          title={t.keypad.erase}
          className={`lg:hidden flex flex-col items-center justify-center min-h-[56px] rounded-xl border transition-transform active:scale-[0.97] cursor-pointer disabled:opacity-40 ${actionBtnBase}`}
        >
          <Eraser className="w-5 h-5" />
          <span className="hidden md:inline text-xs font-medium mt-1 opacity-80 leading-none">
            {t.keypad.clear}
          </span>
        </button>
      </div>
    </div>
  );
};
