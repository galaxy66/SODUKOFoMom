import { getPreviousDateKey, getTodayDateKey } from '../engine/sudokuEngine';
import type {
  ActiveGame,
  GameHistoryEntry,
  StreakState,
  UserPreferences,
} from '../types/sudoku';

const DB_NAME = 'mindgrid_sudoku_db';
const DB_VERSION = 1;

const STORE_KV = 'kv';
const STORE_SOLVED_SEEDS = 'solvedSeeds';
const STORE_HISTORY = 'history';

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'minimal-light',
  accentColor: null,
  language: 'en',
  adaptiveDifficulty: false,
  highlightConflicts: true,
  soundEnabled: true,
  bgDim: 60,
};

export const DEFAULT_STREAK: StreakState = {
  currentStreak: 0,
  bestStreak: 0,
  lastSolvedDate: null,
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
      if (!db.objectStoreNames.contains(STORE_SOLVED_SEEDS)) {
        db.createObjectStore(STORE_SOLVED_SEEDS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        const hist = db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
        hist.createIndex('solvedAt', 'solvedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function kvGet<T>(key: string): Promise<T | undefined> {
  try {
    const db = await openDb();
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
}

async function kvSet<T>(key: string, value: T | null): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const store = tx.objectStore(STORE_KV);
      if (value === null) {
        store.delete(key);
      } else {
        store.put(value, key);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op in restricted storage environments
  }
}

export async function loadInitialLocalData(): Promise<{
  activeGame: ActiveGame | null;
  preferences: UserPreferences;
  streak: StreakState;
  history: GameHistoryEntry[];
  solvedSeeds: Set<string>;
  customBgBlob: Blob | null;
}> {
  try {
    const db = await openDb();

    const [activeGame, preferences, streak, customBgBlob] = await Promise.all([
      kvGet<ActiveGame>('activeGame'),
      kvGet<UserPreferences>('preferences'),
      kvGet<StreakState>('streakState'),
      kvGet<Blob>('customBgBlob'),
    ]);

    const history = await new Promise<GameHistoryEntry[]>((resolve) => {
      const tx = db.transaction(STORE_HISTORY, 'readonly');
      const req = tx.objectStore(STORE_HISTORY).getAll();
      req.onsuccess = () => {
        const items = (req.result as GameHistoryEntry[]) ?? [];
        items.sort((a, b) => b.solvedAt - a.solvedAt);
        resolve(items);
      };
      req.onerror = () => resolve([]);
    });

    const solvedSeeds = await new Promise<Set<string>>((resolve) => {
      const tx = db.transaction(STORE_SOLVED_SEEDS, 'readonly');
      const req = tx.objectStore(STORE_SOLVED_SEEDS).getAllKeys();
      req.onsuccess = () => {
        resolve(new Set((req.result as string[]) ?? []));
      };
      req.onerror = () => resolve(new Set());
    });

    return {
      activeGame: activeGame ?? null,
      preferences: { ...DEFAULT_PREFERENCES, ...(preferences ?? {}) },
      streak: streak ?? DEFAULT_STREAK,
      history,
      solvedSeeds,
      customBgBlob: customBgBlob ?? null,
    };
  } catch {
    return {
      activeGame: null,
      preferences: DEFAULT_PREFERENCES,
      streak: DEFAULT_STREAK,
      history: [],
      solvedSeeds: new Set(),
      customBgBlob: null,
    };
  }
}

export async function saveActiveGame(game: ActiveGame | null): Promise<void> {
  await kvSet('activeGame', game);
}

export async function savePreferences(prefs: UserPreferences): Promise<void> {
  await kvSet('preferences', prefs);
}

export async function saveCustomBgBlob(blob: Blob | null): Promise<void> {
  await kvSet('customBgBlob', blob);
}

export function calculateNextStreak(current: StreakState, dateKey: string = getTodayDateKey()): StreakState {
  if (current.lastSolvedDate === dateKey) {
    return current;
  }
  const yesterday = getPreviousDateKey(dateKey);
  const nextCurrent = current.lastSolvedDate === yesterday ? current.currentStreak + 1 : 1;
  return {
    currentStreak: nextCurrent,
    bestStreak: Math.max(current.bestStreak, nextCurrent),
    lastSolvedDate: dateKey,
  };
}

export async function recordSolvedPuzzle(
  entry: GameHistoryEntry,
  prevStreak: StreakState
): Promise<StreakState> {
  const nextStreak = calculateNextStreak(prevStreak, entry.dateKey);
  const seedKey = `${entry.difficulty}:${entry.seed}`;

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_HISTORY, STORE_SOLVED_SEEDS, STORE_KV], 'readwrite');
      tx.objectStore(STORE_HISTORY).put(entry);
      tx.objectStore(STORE_SOLVED_SEEDS).put({ key: seedKey, solvedAt: entry.solvedAt });
      tx.objectStore(STORE_KV).put(nextStreak, 'streakState');
      tx.objectStore(STORE_KV).delete('activeGame');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful fallback
  }

  return nextStreak;
}

export async function compressImageToBlob(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxDim = 1440;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (blob) resolve(blob);
            else reject(new Error('Image compression failed'));
          },
          'image/jpeg',
          0.82
        );
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load selected image'));
    };
    img.src = url;
  });
}
