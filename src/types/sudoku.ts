export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type ThemeId = 'minimal-light' | 'minimal-dark' | 'playful';

export type LanguageCode = 'en' | 'fa';

export type AppTab = 'play' | 'history' | 'themes';

export type GameStatus = 'PLAYING' | 'PAUSED' | 'SOLVED';

export interface MoveRecord {
  t: number; // elapsed ms from puzzle start
  idx: number; // cell index 0..80
  val: number; // digit 1..9 or 0
  type: 'set' | 'erase' | 'note' | 'undo';
}

export interface UndoSnapshot {
  board: number[];
  notes: number[][];
}

export interface ActiveGame {
  seed: string;
  difficulty: Difficulty;
  isDaily: boolean;
  dailyDateKey?: string;
  puzzle: number[]; // immutable starting clues (0 = empty)
  solution: number[]; // verified unique 81-cell solution
  board: number[]; // current board state
  notes: number[][]; // 81 arrays of candidate digits 1..9
  undoStack: UndoSnapshot[];
  moveLog: MoveRecord[];
  undoCount: number;
  elapsedMs: number;
  startedAt: number;
}

export interface GameHistoryEntry {
  id: string;
  seed: string;
  difficulty: Difficulty;
  isDaily: boolean;
  dailyDateKey?: string;
  timeMs: number;
  undoCount: number;
  solvedAt: number;
  dateKey: string;
  moveLog: MoveRecord[];
  synced: boolean;
}

export interface StreakState {
  currentStreak: number;
  bestStreak: number;
  lastSolvedDate: string | null;
}

export interface UserPreferences {
  theme: ThemeId;
  accentColor?: string | null;
  language: LanguageCode;
  adaptiveDifficulty: boolean;
  highlightConflicts: boolean;
  soundEnabled: boolean;
  bgDim: number; // 30..85 percentage
}

export interface AdaptiveResult {
  nextDifficulty: Difficulty;
  direction: 'up' | 'down' | 'same';
  reason: string | null;
}
