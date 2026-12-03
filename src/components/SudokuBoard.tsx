import React from 'react';
import { Pause, Play } from 'lucide-react';
import type { GameStatus, ThemeId } from '../types/sudoku';

interface SudokuBoardProps {
  puzzle: number[];
  board: number[];
  notes: number[][];
  selectedIdx: number | null;
  conflicts: Set<number>;
  highlightConflicts: boolean;
  status: GameStatus;
  theme: ThemeId;
  onSelectCell: (idx: number) => void;
  onResume: () => void;
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({
  puzzle,
  board,
  notes,
  selectedIdx,
  conflicts,
  highlightConflicts,
  status,
  theme,
  onSelectCell,
  onResume,
}) => {
  const isPlayful = theme === 'playful';

  const selectedVal = selectedIdx !== null ? board[selectedIdx] : 0;
  const selRow = selectedIdx !== null ? Math.floor(selectedIdx / 9) : -1;
  const selCol = selectedIdx !== null ? selectedIdx % 9 : -1;
  const selBox =
    selectedIdx !== null
      ? Math.floor(selRow / 3) * 3 + Math.floor(selCol / 3)
      : -1;

  const outerBorderClass = isPlayful
    ? 'border-2 border-teal-700/80 bg-white/95 shadow-lg shadow-teal-900/10'
    : 'border-2 border-slate-800 dark:border-slate-300 bg-white/95 dark:bg-slate-900/95 shadow-sm';

  return (
    <div className="relative w-full max-w-[460px] mx-auto select-none">
      <div
        role="grid"
        aria-label="Sudoku 9 by 9 board"
        className={`grid grid-cols-9 aspect-square w-full rounded-2xl overflow-hidden ${outerBorderClass}`}
      >
        {board.map((val, idx) => {
          const r = Math.floor(idx / 9);
          const c = idx % 9;
          const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
          const isGiven = puzzle[idx] !== 0;
          const isSelected = selectedIdx === idx;
          const isPeer =
            selectedIdx !== null &&
            !isSelected &&
            (r === selRow || c === selCol || b === selBox);
          const isSameDigit =
            selectedVal !== 0 && val === selectedVal && !isSelected;
          const hasConflict = highlightConflicts && conflicts.has(idx);

          // Borders for 3x3 subgrids
          const rightBorder =
            c === 8
              ? ''
              : c === 2 || c === 5
              ? isPlayful
                ? 'border-r-2 border-r-teal-700/75'
                : 'border-r-2 border-r-slate-800 dark:border-r-slate-300'
              : isPlayful
              ? 'border-r border-r-teal-100'
              : 'border-r border-r-slate-200 dark:border-r-slate-800';

          const bottomBorder =
            r === 8
              ? ''
              : r === 2 || r === 5
              ? isPlayful
                ? 'border-b-2 border-b-teal-700/75'
                : 'border-b-2 border-b-slate-800 dark:border-b-slate-300'
              : isPlayful
              ? 'border-b border-b-teal-100'
              : 'border-b border-b-slate-200 dark:border-b-slate-800';

          // Cell surface background
          let bgClass = isPlayful
            ? 'bg-white'
            : 'bg-white dark:bg-slate-900';

          if (isSelected) {
            bgClass = isPlayful
              ? 'bg-orange-200/80 ring-2 ring-inset ring-orange-500'
              : 'bg-blue-100 dark:bg-blue-900/70 ring-2 ring-inset ring-blue-600 dark:ring-blue-400';
          } else if (hasConflict) {
            bgClass = isPlayful
              ? 'bg-rose-100/90'
              : 'bg-rose-50 dark:bg-rose-950/60';
          } else if (isSameDigit) {
            bgClass = isPlayful
              ? 'bg-emerald-100/80'
              : 'bg-blue-50 dark:bg-blue-950/70';
          } else if (isPeer) {
            bgClass = isPlayful
              ? 'bg-sky-50/90'
              : 'bg-slate-100/80 dark:bg-slate-800/60';
          }

          // Digit color
          let textClass = '';
          if (hasConflict && !isGiven) {
            textClass = 'text-rose-700 dark:text-rose-300 font-semibold';
          } else if (isGiven) {
            textClass = isPlayful
              ? 'text-slate-900 font-bold'
              : 'text-slate-900 dark:text-slate-100 font-bold';
          } else {
            textClass = isPlayful
              ? 'text-orange-600 font-semibold'
              : 'text-blue-700 dark:text-blue-300 font-medium';
          }

          const cellNotes = notes[idx] ?? [];

          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              aria-label={`Row ${r + 1} Column ${c + 1}${val ? ` value ${val}` : ' empty'}${isGiven ? ' fixed' : ''}`}
              aria-selected={isSelected}
              aria-invalid={hasConflict}
              onClick={() => onSelectCell(idx)}
              className={`relative flex items-center justify-center w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors duration-100 cursor-pointer ${rightBorder} ${bottomBorder} ${bgClass}`}
            >
              {status !== 'PAUSED' && val !== 0 ? (
                <span
                  className={`font-mono-num text-[clamp(1.1rem,3.6vw,1.65rem)] leading-none ${textClass}`}
                >
                  {val}
                </span>
              ) : status !== 'PAUSED' && cellNotes.length > 0 ? (
                <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-0.5 pointer-events-none">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <span
                      key={n}
                      className={`font-mono-num flex items-center justify-center text-[clamp(0.5rem,1.45vw,0.68rem)] leading-none ${
                        cellNotes.includes(n)
                          ? isPlayful
                            ? 'text-teal-800 font-semibold'
                            : 'text-slate-500 dark:text-slate-400 font-medium'
                          : 'opacity-0'
                      }`}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Accessible non-hue-only conflict indicator */}
              {status !== 'PAUSED' && hasConflict && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-xs bg-rose-600 dark:bg-rose-400"
                />
              )}
            </button>
          );
        })}
      </div>

      {status === 'PAUSED' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-slate-900/75 backdrop-blur-md text-white p-6 text-center">
          <Pause className="w-8 h-8 mb-3 opacity-90" />
          <p className="font-display text-xl font-semibold">Game Paused</p>
          <p className="mt-1 text-sm text-slate-300">
            Timer is paused and digits are hidden.
          </p>
          <button
            type="button"
            onClick={onResume}
            className={`mt-5 inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
              isPlayful
                ? 'bg-orange-500 hover:bg-orange-400 text-white'
                : 'bg-blue-500 hover:bg-blue-400 text-slate-950'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume</span>
          </button>
        </div>
      )}
    </div>
  );
};
