import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Coffee,
  Flame,
  Globe,
  Grid3X3,
  History,
  Mail,
  Moon,
  Palette,
  Pause,
  Play,
  Plus,
  Sun,
} from 'lucide-react';
import {
  DIFFICULTIES,
  computeAdaptiveDifficulty,
  findConflicts,
  formatDuration,
  generateSeededPuzzle,
  generateUnseenSeed,
  getDailyPuzzleConfig,
  getTodayDateKey,
  isBoardSolved,
} from './engine/sudokuEngine';
import { LANGUAGE_OPTIONS, getTranslations } from './i18n/translations';
import {
  DEFAULT_PREFERENCES,
  DEFAULT_STREAK,
  compressImageToBlob,
  loadInitialLocalData,
  recordSolvedPuzzle,
  saveActiveGame,
  saveCustomBgBlob,
  savePreferences,
} from './storage/db';
import type {
  ActiveGame,
  AdaptiveResult,
  AppTab,
  Difficulty,
  GameHistoryEntry,
  GameStatus,
  LanguageCode,
  MoveRecord,
  StreakState,
  UserPreferences,
} from './types/sudoku';
import { soundFx } from './utils/sound';
import { applyAccentCssVars, getEffectiveAccent } from './utils/themeColor';
import { SudokuBoard } from './components/SudokuBoard';
import { NumberPad } from './components/NumberPad';
import { VictoryOverlay } from './components/VictoryOverlay';
import { HistoryView } from './components/HistoryView';
import { ThemeSettingsView } from './components/ThemeSettingsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ContactModal } from './components/ContactModal';

function emptyNotes(): number[][] {
  return Array.from({ length: 81 }, () => []);
}

function buildActiveGame(
  difficulty: Difficulty,
  solvedSeeds: Set<string>,
  options?: { isDaily?: boolean }
): ActiveGame {
  const isDaily = !!options?.isDaily;
  let targetDifficulty = difficulty;
  let seed: string;
  let dailyDateKey: string | undefined;

  if (isDaily) {
    const dailyCfg = getDailyPuzzleConfig();
    seed = dailyCfg.seed;
    targetDifficulty = dailyCfg.difficulty;
    dailyDateKey = dailyCfg.dateKey;
  } else {
    seed = generateUnseenSeed(difficulty, solvedSeeds);
  }

  const { puzzle, solution } = generateSeededPuzzle(seed, targetDifficulty);
  return {
    seed,
    difficulty: targetDifficulty,
    isDaily,
    dailyDateKey,
    puzzle,
    solution,
    board: puzzle.slice(),
    notes: emptyNotes(),
    undoStack: [],
    moveLog: [],
    undoCount: 0,
    elapsedMs: 0,
    startedAt: Date.now(),
  };
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('play');
  const [game, setGame] = useState<ActiveGame | null>(null);
  const [status, setStatus] = useState<GameStatus>('PLAYING');
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [streak, setStreak] = useState<StreakState>(DEFAULT_STREAK);
  const [history, setHistory] = useState<GameHistoryEntry[]>([]);
  const [solvedSeeds, setSolvedSeeds] = useState<Set<string>>(() => new Set());
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [lastAdaptiveResult, setLastAdaptiveResult] = useState<AdaptiveResult | null>(null);
  const [lastSolvedMeta, setLastSolvedMeta] = useState<{
    timeMs: number;
    undoCount: number;
    difficulty: Difficulty;
    seed: string;
    isDaily: boolean;
  } | null>(null);

  const bgUrlRef = useRef<string | null>(null);
  const gameRef = useRef<ActiveGame | null>(null);
  gameRef.current = game;

  const t = useMemo(() => getTranslations(preferences.language), [preferences.language]);

  // Initial load from IndexedDB
  useEffect(() => {
    let cancelled = false;
    loadInitialLocalData().then((data) => {
      if (cancelled) return;
      setPreferences(data.preferences);
      setStreak(data.streak);
      setHistory(data.history);
      setSolvedSeeds(data.solvedSeeds);

      if (data.customBgBlob) {
        const url = URL.createObjectURL(data.customBgBlob);
        bgUrlRef.current = url;
        setCustomBgUrl(url);
      }

      if (data.activeGame) {
        setGame(data.activeGame);
      } else {
        const initial = buildActiveGame('easy', data.solvedSeeds);
        setGame(initial);
        void saveActiveGame(initial);
      }
      setReady(true);
    });

    return () => {
      cancelled = true;
      if (bgUrlRef.current) URL.revokeObjectURL(bgUrlRef.current);
    };
  }, []);

  // Sync theme .dark class, accent CSS variables, meta theme-color, and HTML lang/dir
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'minimal-dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    applyAccentCssVars(preferences.theme, preferences.accentColor);

    root.lang = preferences.language;
    root.dir = preferences.language === 'fa' ? 'rtl' : 'ltr';

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      const color =
        preferences.theme === 'minimal-dark'
          ? '#0f172a'
          : preferences.theme === 'playful'
          ? '#fffdf7'
          : '#f8fafc';
      themeColorMeta.setAttribute('content', color);
    }
  }, [preferences.theme, preferences.accentColor, preferences.language]);

  // Accurate elapsed timer while PLAYING on Play tab and visible
  useEffect(() => {
    if (!ready || status !== 'PLAYING' || activeTab !== 'play') return;

    let lastTick = Date.now();
    let persistCounter = 0;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') {
        lastTick = Date.now();
        return;
      }
      const now = Date.now();
      const delta = Math.min(2000, Math.max(0, now - lastTick));
      lastTick = now;

      setGame((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, elapsedMs: prev.elapsedMs + delta };
        persistCounter++;
        if (persistCounter % 4 === 0) {
          void saveActiveGame(updated);
        }
        return updated;
      });
    }, 500);

    return () => window.clearInterval(timer);
  }, [ready, status, activeTab]);

  // Auto-save on visibility hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (gameRef.current && status === 'PLAYING') {
          void saveActiveGame(gameRef.current);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [status]);

  const todayKey = getTodayDateKey();
  const dailyCompletedToday = useMemo(
    () => history.some((h) => h.isDaily && h.dailyDateKey === todayKey),
    [history, todayKey]
  );

  const conflicts = useMemo(
    () => (game ? findConflicts(game.board) : new Set<number>()),
    [game]
  );

  const startNewPuzzle = useCallback(
    (difficulty: Difficulty, isDaily = false) => {
      const nextGame = buildActiveGame(difficulty, solvedSeeds, { isDaily });
      setGame(nextGame);
      setStatus('PLAYING');
      setShowVictoryModal(false);
      setSelectedIdx(null);
      setNotesMode(false);
      setLastAdaptiveResult(null);
      setLastSolvedMeta(null);
      setActiveTab('play');
      void saveActiveGame(nextGame);
    },
    [solvedSeeds]
  );

  const handlePlayDaily = useCallback(() => {
    const dailyCfg = getDailyPuzzleConfig();
    if (game && game.isDaily && game.dailyDateKey === dailyCfg.dateKey && status !== 'SOLVED') {
      setActiveTab('play');
      setStatus('PLAYING');
      return;
    }
    startNewPuzzle(dailyCfg.difficulty, true);
  }, [game, startNewPuzzle, status]);

  const completeSolvedGame = useCallback(
    async (solvedGame: ActiveGame) => {
      setStatus('SOLVED');
      soundFx.victory(preferences.soundEnabled);

      const dateKey = getTodayDateKey();
      const entry: GameHistoryEntry = {
        id: `${solvedGame.seed}-${Date.now()}`,
        seed: solvedGame.seed,
        difficulty: solvedGame.difficulty,
        isDaily: solvedGame.isDaily,
        dailyDateKey: solvedGame.dailyDateKey,
        timeMs: solvedGame.elapsedMs,
        undoCount: solvedGame.undoCount,
        solvedAt: Date.now(),
        dateKey,
        moveLog: solvedGame.moveLog,
        synced: false,
      };

      const nextHistory = [entry, ...history];
      const nextSeeds = new Set(solvedSeeds);
      nextSeeds.add(`${solvedGame.difficulty}:${solvedGame.seed}`);

      const nextStreak = await recordSolvedPuzzle(entry, streak);

      setHistory(nextHistory);
      setSolvedSeeds(nextSeeds);
      setStreak(nextStreak);
      setLastSolvedMeta({
        timeMs: solvedGame.elapsedMs,
        undoCount: solvedGame.undoCount,
        difficulty: solvedGame.difficulty,
        seed: solvedGame.seed,
        isDaily: solvedGame.isDaily,
      });

      if (preferences.adaptiveDifficulty && !solvedGame.isDaily) {
        setLastAdaptiveResult(
          computeAdaptiveDifficulty(solvedGame.difficulty, nextHistory)
        );
      } else {
        setLastAdaptiveResult(null);
      }

      setShowVictoryModal(true);
    },
    [history, preferences.adaptiveDifficulty, preferences.soundEnabled, solvedSeeds, streak]
  );

  const handleDigitInput = useCallback(
    (digit: number) => {
      if (!game || status !== 'PLAYING' || selectedIdx === null) return;
      if (game.puzzle[selectedIdx] !== 0) return;

      const snapshot = {
        board: game.board.slice(),
        notes: game.notes.map((n) => n.slice()),
      };

      if (notesMode) {
        const currentNotes = game.notes[selectedIdx];
        const nextCellNotes = currentNotes.includes(digit)
          ? currentNotes.filter((n) => n !== digit)
          : [...currentNotes, digit].sort((a, b) => a - b);

        const nextNotes = game.notes.map((n, i) =>
          i === selectedIdx ? nextCellNotes : n
        );
        const move: MoveRecord = {
          t: game.elapsedMs,
          idx: selectedIdx,
          val: digit,
          type: 'note',
        };
        const updated: ActiveGame = {
          ...game,
          board: game.board.map((v, i) => (i === selectedIdx ? 0 : v)),
          notes: nextNotes,
          undoStack: [...game.undoStack, snapshot],
          moveLog: [...game.moveLog, move],
        };
        soundFx.note(preferences.soundEnabled);
        setGame(updated);
        void saveActiveGame(updated);
        return;
      }

      if (game.board[selectedIdx] === digit) return;

      const nextBoard = game.board.slice();
      nextBoard[selectedIdx] = digit;

      const selR = Math.floor(selectedIdx / 9);
      const selC = selectedIdx % 9;
      const selB = Math.floor(selR / 3) * 3 + Math.floor(selC / 3);
      const nextNotes = game.notes.map((cellNotes, i) => {
        if (i === selectedIdx) return [];
        const r = Math.floor(i / 9);
        const c = i % 9;
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        if (r === selR || c === selC || b === selB) {
          return cellNotes.filter((n) => n !== digit);
        }
        return cellNotes;
      });

      const move: MoveRecord = {
        t: game.elapsedMs,
        idx: selectedIdx,
        val: digit,
        type: 'set',
      };

      const updated: ActiveGame = {
        ...game,
        board: nextBoard,
        notes: nextNotes,
        undoStack: [...game.undoStack, snapshot],
        moveLog: [...game.moveLog, move],
      };

      soundFx.place(preferences.soundEnabled);
      setGame(updated);

      if (isBoardSolved(nextBoard, updated.solution)) {
        void completeSolvedGame(updated);
      } else {
        void saveActiveGame(updated);
      }
    },
    [completeSolvedGame, game, notesMode, preferences.soundEnabled, selectedIdx, status]
  );

  const handleErase = useCallback(() => {
    if (!game || status !== 'PLAYING' || selectedIdx === null) return;
    if (game.puzzle[selectedIdx] !== 0) return;
    if (game.board[selectedIdx] === 0 && game.notes[selectedIdx].length === 0) return;

    const snapshot = {
      board: game.board.slice(),
      notes: game.notes.map((n) => n.slice()),
    };

    const nextBoard = game.board.slice();
    nextBoard[selectedIdx] = 0;
    const nextNotes = game.notes.map((n, i) => (i === selectedIdx ? [] : n));
    const move: MoveRecord = {
      t: game.elapsedMs,
      idx: selectedIdx,
      val: 0,
      type: 'erase',
    };

    const updated: ActiveGame = {
      ...game,
      board: nextBoard,
      notes: nextNotes,
      undoStack: [...game.undoStack, snapshot],
      moveLog: [...game.moveLog, move],
    };

    soundFx.undo(preferences.soundEnabled);
    setGame(updated);
    void saveActiveGame(updated);
  }, [game, preferences.soundEnabled, selectedIdx, status]);

  const handleUndo = useCallback(() => {
    if (!game || status !== 'PLAYING' || game.undoStack.length === 0) return;
    const prev = game.undoStack[game.undoStack.length - 1];
    const move: MoveRecord = {
      t: game.elapsedMs,
      idx: selectedIdx ?? -1,
      val: 0,
      type: 'undo',
    };
    const updated: ActiveGame = {
      ...game,
      board: prev.board,
      notes: prev.notes,
      undoStack: game.undoStack.slice(0, -1),
      undoCount: game.undoCount + 1,
      moveLog: [...game.moveLog, move],
    };
    soundFx.undo(preferences.soundEnabled);
    setGame(updated);
    void saveActiveGame(updated);
  }, [game, preferences.soundEnabled, selectedIdx, status]);

  const handleRestartBoard = useCallback(() => {
    if (!game || status === 'SOLVED') return;
    const updated: ActiveGame = {
      ...game,
      board: game.puzzle.slice(),
      notes: emptyNotes(),
      undoStack: [],
      moveLog: [],
      undoCount: 0,
      elapsedMs: 0,
      startedAt: Date.now(),
    };
    setStatus('PLAYING');
    setSelectedIdx(null);
    setGame(updated);
    void saveActiveGame(updated);
  }, [game, status]);

  useEffect(() => {
    if (activeTab !== 'play' || !game) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.key === ' ' || e.key.toLowerCase() === 'p') {
        if (status !== 'SOLVED') {
          e.preventDefault();
          setStatus((s) => (s === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
        }
        return;
      }

      if (status !== 'PLAYING') return;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleDigitInput(Number(e.key));
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNotesMode((m) => !m);
        return;
      }

      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight'
      ) {
        e.preventDefault();
        setSelectedIdx((curr) => {
          if (curr === null) return 40;
          const r = Math.floor(curr / 9);
          const c = curr % 9;
          if (e.key === 'ArrowUp') return ((r + 8) % 9) * 9 + c;
          if (e.key === 'ArrowDown') return ((r + 1) % 9) * 9 + c;
          if (e.key === 'ArrowLeft') return r * 9 + ((c + 8) % 9);
          return r * 9 + ((c + 1) % 9);
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, game, handleDigitInput, handleErase, handleUndo, status]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      void savePreferences(next);
      return next;
    });
  }, []);

  const handleUploadBackground = useCallback(async (file: File) => {
    const compressed = await compressImageToBlob(file);
    await saveCustomBgBlob(compressed);
    if (bgUrlRef.current) URL.revokeObjectURL(bgUrlRef.current);
    const nextUrl = URL.createObjectURL(compressed);
    bgUrlRef.current = nextUrl;
    setCustomBgUrl(nextUrl);
  }, []);

  const handleClearBackground = useCallback(async () => {
    await saveCustomBgBlob(null);
    if (bgUrlRef.current) {
      URL.revokeObjectURL(bgUrlRef.current);
      bgUrlRef.current = null;
    }
    setCustomBgUrl(null);
  }, []);

  const isPlayful = preferences.theme === 'playful';
  const isDark = preferences.theme === 'minimal-dark';
  const handleToggleLightDark = useCallback(() => {
    updatePreferences({
      theme: preferences.theme === 'minimal-dark' ? 'minimal-light' : 'minimal-dark',
    });
  }, [preferences.theme, updatePreferences]);

  const canvasThemeClass = isPlayful
    ? 'bg-[#FFFDF7] text-slate-900'
    : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100';

  if (!ready || !game) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 text-sm">
        {t.preparing}
      </div>
    );
  }

  return (
    <div className={`relative min-h-dvh flex flex-col ${canvasThemeClass} transition-colors duration-200`}>
      {/* Custom Uploaded Background Layer */}
      {customBgUrl && (
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
          <img
            src={customBgUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-slate-950 backdrop-blur-[2px]"
            style={{ opacity: preferences.bgDim / 100 }}
          />
        </div>
      )}

      {/* Top Navigation Bar — 3-Zone Contract */}
      <header
        className={`relative z-20 border-b ${
          customBgUrl
            ? 'bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-white/20 dark:border-slate-800'
            : isPlayful
            ? 'bg-[#FFFDF7]/95 border-teal-200/70'
            : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('play')}
            className="font-display text-xl font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: Concise single-line navigation links (Desktop) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-base font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('play')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'play'
                  ? 'text-[var(--accent)] underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t.nav.play}
            </button>
            <button
              type="button"
              onClick={handlePlayDaily}
              className="py-1 whitespace-nowrap shrink-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              {t.nav.daily}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'history'
                  ? 'text-[var(--accent)] underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t.nav.history}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('themes')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'themes'
                  ? 'text-[var(--accent)] underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t.nav.themes}
            </button>
          </nav>

          {/* Zone 3: Quick Theme Color Picker + Light/Dark Toggle + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              title={t.nav.pickColor}
              aria-label={t.nav.pickColor}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer overflow-hidden"
            >
              <span
                className="w-5 h-5 rounded-full border border-black/15 dark:border-white/25 shadow-xs"
                style={{
                  backgroundColor: getEffectiveAccent(
                    preferences.theme,
                    preferences.accentColor
                  ),
                }}
              />
              <input
                type="color"
                aria-label={t.nav.pickColor}
                value={getEffectiveAccent(preferences.theme, preferences.accentColor)}
                onChange={(e) =>
                  updatePreferences({ accentColor: e.target.value.toUpperCase() })
                }
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={handleToggleLightDark}
              aria-label={isDark ? t.nav.toLight : t.nav.toDark}
              title={isDark ? t.nav.toLight : t.nav.toDark}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <PWAInstallButton theme={preferences.theme} t={t} variant="header" />
            <button
              type="button"
              onClick={() => startNewPuzzle(game.difficulty, false)}
              className="hidden md:inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer bg-[var(--accent)] text-[var(--accent-fg)]"
            >
              <Plus className="w-4 h-4" />
              <span>{t.nav.newPuzzle}</span>
            </button>
            <button
              type="button"
              onClick={handlePlayDaily}
              aria-label={dailyCompletedToday ? t.nav.dailyDone : t.nav.daily}
              title={dailyCompletedToday ? t.nav.dailyDone : t.nav.daily}
              className="md:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span className="sr-only">
                {dailyCompletedToday ? t.nav.dailyDone : t.nav.daily}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-8 md:py-8">
        {activeTab === 'play' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-3.5">
              {/* Difficulty Segmented Control */}
              <div className="max-w-[500px] mx-auto flex items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="Puzzle difficulty"
                  className={`flex items-center gap-1 p-1 rounded-xl flex-1 overflow-x-auto ${
                    isPlayful
                      ? 'bg-teal-50/90 border border-teal-200/70'
                      : 'bg-slate-200/70 dark:bg-slate-800/90'
                  }`}
                >
                  {DIFFICULTIES.map((diff) => {
                    const active = !game.isDaily && game.difficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => startNewPuzzle(diff, false)}
                        className={`flex-1 min-h-[42px] px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? isPlayful
                              ? 'bg-white text-[var(--accent)] shadow-xs'
                              : 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {t.difficulty[diff]}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={game.isDaily}
                    onClick={handlePlayDaily}
                    className={`flex-1 min-h-[42px] px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      game.isDaily
                        ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {t.nav.daily}
                  </button>
                </div>
              </div>

              {/* Quiet Unboxed Game Metadata + Timer */}
              <div
                className={`max-w-[500px] mx-auto flex items-center justify-between gap-4 px-3 py-2 rounded-xl ${
                  customBgUrl
                    ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm'
                    : ''
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                  <span>
                    {game.isDaily
                      ? `${t.nav.daily} · ${t.difficulty[game.difficulty]}`
                      : t.difficulty[game.difficulty]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{game.seed}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Flame className="w-4 h-4 text-orange-500" />
                    {streak.currentStreak}d
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono-num text-lg font-bold">
                    {formatDuration(game.elapsedMs)}
                  </span>
                  {status !== 'SOLVED' && (
                    <button
                      type="button"
                      onClick={() =>
                        setStatus((s) => (s === 'PLAYING' ? 'PAUSED' : 'PLAYING'))
                      }
                      aria-label={
                        status === 'PAUSED' ? t.board.resumeTimer : t.board.pauseTimer
                      }
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {status === 'PAUSED' ? (
                        <Play className="w-4 h-4 fill-current" />
                      ) : (
                        <Pause className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* 9x9 Sudoku Grid */}
              <SudokuBoard
                puzzle={game.puzzle}
                board={game.board}
                notes={game.notes}
                selectedIdx={selectedIdx}
                conflicts={conflicts}
                highlightConflicts={preferences.highlightConflicts}
                status={status}
                theme={preferences.theme}
                t={t}
                onSelectCell={(idx) => {
                  if (status === 'PAUSED') return;
                  setSelectedIdx(idx);
                }}
                onResume={() => setStatus('PLAYING')}
              />
            </div>

            <div className="lg:col-span-5 space-y-5 lg:pt-12">
              {status === 'SOLVED' && !showVictoryModal && (
                <div
                  className={`max-w-[500px] mx-auto p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                    isPlayful
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  <div>
                    <p className="font-display text-base font-semibold">
                      {t.board.boardComplete}
                    </p>
                    <p className="text-sm opacity-80 font-mono-num">
                      {formatDuration(game.elapsedMs)} · {game.undoCount}{' '}
                      {t.board.undosSuffix}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      startNewPuzzle(
                        lastAdaptiveResult?.nextDifficulty ?? game.difficulty,
                        false
                      )
                    }
                    aria-label={t.board.nextPuzzle}
                    title={t.board.nextPuzzle}
                    className="min-h-[44px] min-w-[44px] px-3.5 md:px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-opacity"
                  >
                    <span className="hidden md:inline">{t.board.nextPuzzle}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
                  </button>
                </div>
              )}

              <div
                className={`max-w-[500px] mx-auto p-4 rounded-2xl ${
                  customBgUrl
                    ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/70 dark:border-slate-800'
                    : ''
                }`}
              >
                <NumberPad
                  board={game.board}
                  notesMode={notesMode}
                  canUndo={game.undoStack.length > 0}
                  undoCount={game.undoCount}
                  disabled={status !== 'PLAYING'}
                  theme={preferences.theme}
                  t={t}
                  onDigit={handleDigitInput}
                  onErase={handleErase}
                  onUndo={handleUndo}
                  onToggleNotes={() => setNotesMode((m) => !m)}
                  onRestartBoard={handleRestartBoard}
                />

                <p className="hidden lg:block mt-5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t.board.shortcuts}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            streak={streak}
            adaptiveDifficulty={preferences.adaptiveDifficulty}
            dailyCompletedToday={dailyCompletedToday}
            theme={preferences.theme}
            t={t}
            onToggleAdaptive={() =>
              updatePreferences({ adaptiveDifficulty: !preferences.adaptiveDifficulty })
            }
            onPlayDaily={handlePlayDaily}
          />
        )}

        {activeTab === 'themes' && (
          <ThemeSettingsView
            preferences={preferences}
            customBgUrl={customBgUrl}
            t={t}
            onUpdatePreferences={updatePreferences}
            onUploadBackground={handleUploadBackground}
            onClearBackground={handleClearBackground}
          />
        )}
      </main>

      {/* Bottom Support & Language Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-2 pb-20 md:pb-6">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 py-4 border-t text-sm ${
            customBgUrl
              ? 'border-white/25 text-white/90'
              : isPlayful
              ? 'border-teal-200/80 text-slate-600'
              : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
          }`}
        >
          <span>{t.footer.tagline}</span>
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100">
              <Globe className="w-4 h-4 opacity-70 shrink-0" />
              <span className="sr-only">{t.footer.languageLabel}</span>
              <select
                aria-label={t.footer.languageLabel}
                value={preferences.language}
                onChange={(e) =>
                  updatePreferences({ language: e.target.value as LanguageCode })
                }
                className="bg-transparent text-sm font-semibold focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setShowContactModal(true)}
              aria-label={t.footer.contactMe}
              title={t.footer.contactMe}
              className={`inline-flex items-center justify-center gap-2 min-h-[42px] min-w-[42px] px-3 md:px-4 py-2 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                customBgUrl
                  ? 'bg-white/90 text-slate-900 border-white/40 hover:bg-white'
                  : isPlayful
                  ? 'bg-white hover:bg-sky-50 text-slate-800 border-teal-200'
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{t.footer.contactMe}</span>
            </button>

            <a
              href="https://www.coffeebede.com/galaxy66"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.footer.giveCoffee}
              title={t.footer.giveCoffee}
              className={`inline-flex items-center justify-center gap-2 min-h-[42px] min-w-[42px] px-3 md:px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isPlayful
                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                  : 'bg-amber-600 hover:bg-amber-700 text-white'
              }`}
            >
              <Coffee className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{t.footer.giveCoffee}</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation (Icon-only on mobile) */}
      <nav
        aria-label="Mobile navigation"
        className={`md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 border-t backdrop-blur-md grid grid-cols-3 items-center ${
          isPlayful
            ? 'bg-[#FFFDF7]/95 border-teal-200/80'
            : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800'
        }`}
      >
        <button
          type="button"
          onClick={() => setActiveTab('play')}
          aria-label={t.nav.play}
          title={t.nav.play}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            activeTab === 'play'
              ? 'text-[var(--accent)]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Grid3X3 className="w-6 h-6" />
          <span className="sr-only">{t.nav.play}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          aria-label={t.nav.history}
          title={t.nav.history}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            activeTab === 'history'
              ? 'text-[var(--accent)]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <History className="w-6 h-6" />
          <span className="sr-only">{t.nav.history}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('themes')}
          aria-label={t.nav.themes}
          title={t.nav.themes}
          className={`flex flex-col items-center justify-center h-full cursor-pointer ${
            activeTab === 'themes'
              ? 'text-[var(--accent)]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Palette className="w-6 h-6" />
          <span className="sr-only">{t.nav.themes}</span>
        </button>
      </nav>

      {/* Post-Solve Victory Modal */}
      {showVictoryModal && lastSolvedMeta && (
        <VictoryOverlay
          difficulty={lastSolvedMeta.difficulty}
          seed={lastSolvedMeta.seed}
          isDaily={lastSolvedMeta.isDaily}
          timeMs={lastSolvedMeta.timeMs}
          undoCount={lastSolvedMeta.undoCount}
          streak={streak}
          adaptiveResult={lastAdaptiveResult}
          dailyCompletedToday={dailyCompletedToday}
          theme={preferences.theme}
          t={t}
          onNextPuzzle={(nextDiff) =>
            startNewPuzzle(nextDiff ?? lastSolvedMeta.difficulty, false)
          }
          onPlayDaily={handlePlayDaily}
          onInspectBoard={() => setShowVictoryModal(false)}
        />
      )}

      {showContactModal && (
        <ContactModal
          theme={preferences.theme}
          t={t}
          onClose={() => setShowContactModal(false)}
        />
      )}

      <OfflineIndicator t={t} />
    </div>
  );
}
