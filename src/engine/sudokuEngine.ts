import type { AdaptiveResult, Difficulty, GameHistoryEntry } from '../types/sudoku';

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
};

const TARGET_CLUES: Record<Difficulty, number> = {
  easy: 42,
  medium: 34,
  hard: 28,
  expert: 24,
};

const ADAPTIVE_TARGET_MS: Record<Difficulty, number> = {
  easy: 180_000, // 3 min
  medium: 360_000, // 6 min
  hard: 600_000, // 10 min
  expert: 900_000, // 15 min
};

export function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getTodayDateKey(dt);
}

export function getDailyPuzzleConfig(dateKey: string = getTodayDateKey()): {
  seed: string;
  difficulty: Difficulty;
  dateKey: string;
} {
  const [y, m, d] = dateKey.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  const difficulty: Difficulty = day === 0 || day === 6 ? 'hard' : 'medium';
  return {
    seed: `daily-${dateKey}`,
    difficulty,
    dateKey,
  };
}

/**
 * Counts valid Sudoku solutions for a grid up to `limit` (default 2)
 * using bitmask constraints and Minimum Remaining Values (MRV).
 */
export function countSolutions(grid: number[], limit = 2): number {
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const work = grid.slice();

  for (let i = 0; i < 81; i++) {
    const val = work[i];
    if (val !== 0) {
      const r = Math.floor(i / 9);
      const c = i % 9;
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      const bit = 1 << val;
      if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) {
        return 0;
      }
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
    }
  }

  let count = 0;

  function search(): void {
    if (count >= limit) return;

    let bestIdx = -1;
    let bestMask = 0;
    let bestChoices = 10;

    for (let i = 0; i < 81; i++) {
      if (work[i] !== 0) continue;
      const r = Math.floor(i / 9);
      const c = i % 9;
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      const used = rows[r] | cols[c] | boxes[b];
      const availMask = (~used) & 0x3fe; // bits 1..9

      if (availMask === 0) return; // dead end

      // Count set bits
      let choices = 0;
      let tmp = availMask;
      while (tmp) {
        tmp &= tmp - 1;
        choices++;
      }

      if (choices < bestChoices) {
        bestChoices = choices;
        bestIdx = i;
        bestMask = availMask;
        if (choices === 1) break;
      }
    }

    if (bestIdx === -1) {
      count++;
      return;
    }

    const r = Math.floor(bestIdx / 9);
    const c = bestIdx % 9;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);

    for (let num = 1; num <= 9; num++) {
      const bit = 1 << num;
      if (!(bestMask & bit)) continue;
      work[bestIdx] = num;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;

      search();

      work[bestIdx] = 0;
      rows[r] &= ~bit;
      cols[c] &= ~bit;
      boxes[b] &= ~bit;

      if (count >= limit) return;
    }
  }

  search();
  return count;
}

function generateSolvedBoard(rng: () => number): number[] {
  const board = new Array<number>(81).fill(0);
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);

  function fill(pos: number): boolean {
    if (pos === 81) return true;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const digits = shuffleWithRng([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);

    for (const num of digits) {
      const bit = 1 << num;
      if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) continue;
      board[pos] = num;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;

      if (fill(pos + 1)) return true;

      board[pos] = 0;
      rows[r] &= ~bit;
      cols[c] &= ~bit;
      boxes[b] &= ~bit;
    }
    return false;
  }

  fill(0);
  return board;
}

/**
 * Deterministically generates a Sudoku puzzle from (seed, difficulty)
 * and guarantees exactly 1 unique solution via countSolutions(puzzle, 2) === 1.
 */
export function generateSeededPuzzle(
  seed: string,
  difficulty: Difficulty
): { puzzle: number[]; solution: number[] } {
  const rng = createRng(hashSeed(`${difficulty}:${seed}`));
  const solution = generateSolvedBoard(rng);
  const puzzle = solution.slice();

  const targetClues = TARGET_CLUES[difficulty];
  let currentClues = 81;

  // Use rotational symmetry pairs first for balanced boards, then singletons if needed
  const halfIndices = shuffleWithRng(
    Array.from({ length: 41 }, (_, i) => i),
    rng
  );

  for (const idx of halfIndices) {
    if (currentClues <= targetClues) break;
    const mirror = 80 - idx;
    const removedIdx = puzzle[idx];
    const removedMirror = puzzle[mirror];
    if (removedIdx === 0) continue;

    if (idx === mirror) {
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        currentClues -= 1;
      } else {
        puzzle[idx] = removedIdx;
      }
      continue;
    }

    if (currentClues - 2 >= targetClues - 1) {
      puzzle[idx] = 0;
      puzzle[mirror] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        currentClues -= 2;
      } else {
        puzzle[idx] = removedIdx;
        puzzle[mirror] = removedMirror;
      }
    }
  }

  // Final pass on single remaining cells if clue target hasn't been met
  if (currentClues > targetClues) {
    const allCells = shuffleWithRng(
      Array.from({ length: 81 }, (_, i) => i),
      rng
    );
    for (const idx of allCells) {
      if (currentClues <= targetClues) break;
      if (puzzle[idx] === 0) continue;
      const saved = puzzle[idx];
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        currentClues -= 1;
      } else {
        puzzle[idx] = saved;
      }
    }
  }

  // Verification guard
  if (countSolutions(puzzle, 2) !== 1) {
    throw new Error(`Generated puzzle for seed ${seed} did not have a unique solution.`);
  }

  return { puzzle, solution };
}

export function generateUnseenSeed(difficulty: Difficulty, solvedSeeds: Set<string>): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  for (let attempt = 0; attempt < 200; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const candidate = `mg-${code}`;
    if (!solvedSeeds.has(`${difficulty}:${candidate}`)) {
      return candidate;
    }
  }
  return `mg-${Date.now().toString(36)}`;
}

export function findConflicts(board: number[]): Set<number> {
  const conflicts = new Set<number>();

  // Rows
  for (let r = 0; r < 9; r++) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < 9; c++) {
      const idx = r * 9 + c;
      const val = board[idx];
      if (val === 0) continue;
      const list = seen.get(val) ?? [];
      list.push(idx);
      seen.set(val, list);
    }
    for (const indices of seen.values()) {
      if (indices.length > 1) indices.forEach((i) => conflicts.add(i));
    }
  }

  // Columns
  for (let c = 0; c < 9; c++) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < 9; r++) {
      const idx = r * 9 + c;
      const val = board[idx];
      if (val === 0) continue;
      const list = seen.get(val) ?? [];
      list.push(idx);
      seen.set(val, list);
    }
    for (const indices of seen.values()) {
      if (indices.length > 1) indices.forEach((i) => conflicts.add(i));
    }
  }

  // 3x3 Boxes
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const seen = new Map<number, number[]>();
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          const idx = (br * 3 + dr) * 9 + (bc * 3 + dc);
          const val = board[idx];
          if (val === 0) continue;
          const list = seen.get(val) ?? [];
          list.push(idx);
          seen.set(val, list);
        }
      }
      for (const indices of seen.values()) {
        if (indices.length > 1) indices.forEach((i) => conflicts.add(i));
      }
    }
  }

  return conflicts;
}

export function isBoardSolved(board: number[], solution: number[]): boolean {
  for (let i = 0; i < 81; i++) {
    if (board[i] !== solution[i]) return false;
  }
  return true;
}

export function computeAdaptiveDifficulty(
  current: Difficulty,
  history: GameHistoryEntry[]
): AdaptiveResult {
  const recentAtLevel = history
    .filter((h) => h.difficulty === current)
    .slice(0, 2);

  if (recentAtLevel.length < 2) {
    return { nextDifficulty: current, direction: 'same', reason: null };
  }

  const target = ADAPTIVE_TARGET_MS[current];
  const currentIdx = DIFFICULTIES.indexOf(current);

  const fastAndClean = recentAtLevel.every(
    (h) => h.timeMs <= target * 0.75 && h.undoCount <= 3
  );
  if (fastAndClean && currentIdx < DIFFICULTIES.length - 1) {
    const next = DIFFICULTIES[currentIdx + 1];
    return {
      nextDifficulty: next,
      direction: 'up',
      reason: `Fast recent solves — stepped up to ${DIFFICULTY_LABELS[next]}`,
    };
  }

  const struggling =
    recentAtLevel.every((h) => h.timeMs >= target * 1.6) ||
    recentAtLevel.reduce((acc, h) => acc + h.undoCount, 0) / recentAtLevel.length >= 10;
  if (struggling && currentIdx > 0) {
    const next = DIFFICULTIES[currentIdx - 1];
    return {
      nextDifficulty: next,
      direction: 'down',
      reason: `Steady pace — adjusted to ${DIFFICULTY_LABELS[next]}`,
    };
  }

  return { nextDifficulty: current, direction: 'same', reason: null };
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
