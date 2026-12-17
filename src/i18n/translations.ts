import type { Difficulty, LanguageCode, ThemeId } from '../types/sudoku';

export interface Translations {
  brand: string;
  preparing: string;
  nav: {
    play: string;
    daily: string;
    dailyDone: string;
    history: string;
    themes: string;
    newPuzzle: string;
    toDark: string;
    toLight: string;
    pickColor: string;
  };
  difficulty: Record<Difficulty, string>;
  board: {
    ariaLabel: string;
    pausedTitle: string;
    pausedBody: string;
    resume: string;
    pauseTimer: string;
    resumeTimer: string;
    boardComplete: string;
    nextPuzzle: string;
    undosSuffix: string;
    shortcuts: string;
  };
  keypad: {
    undo: string;
    erase: string;
    notes: string;
    on: string;
    off: string;
    reset: string;
    clear: string;
    done: string;
    left: string;
  };
  victory: {
    dailyChallenge: string;
    seed: string;
    puzzleSolved: string;
    solveTime: string;
    undosUsed: string;
    dailyStreak: string;
    adaptivePrefix: string;
    adaptiveUp: (diffLabel: string) => string;
    adaptiveDown: (diffLabel: string) => string;
    nextPuzzleBtn: (diffLabel: string) => string;
    playDailyToday: string;
    viewBoard: string;
  };
  history: {
    title: string;
    subtitle: string;
    currentStreak: string;
    bestStreak: string;
    puzzlesSolved: string;
    fastestSolve: string;
    dailySeed: string;
    todaysDaily: (diffLabel: string) => string;
    dailyDoneDesc: string;
    dailyReadyDesc: string;
    done: string;
    play: string;
    flowCalibration: string;
    adaptiveTitle: string;
    adaptiveDesc: (avgUndo: string) => string;
    recentSolves: string;
    totalCount: (count: number) => string;
    emptyState: string;
    colMode: string;
    colSeed: string;
    colTime: string;
    colUndos: string;
    colDate: string;
  };
  themes: {
    title: string;
    subtitle: string;
    languageSectionTitle: string;
    languageSectionDesc: string;
    colorTheme: string;
    accentTitle: string;
    accentDesc: string;
    customColor: string;
    resetColor: string;
    themeItems: Record<ThemeId, { name: string; description: string }>;
    customBgTitle: string;
    customBgDesc: string;
    saving: string;
    changeImage: string;
    uploadImage: string;
    remove: string;
    scrimPreview: string;
    scrimContrast: string;
    scrimHint: string;
    gameplayPrefs: string;
    highlightConflictsTitle: string;
    highlightConflictsDesc: string;
    soundTitle: string;
    soundDesc: string;
    pwaTitle: string;
    pwaDesc: string;
  };
  pwa: {
    installed: string;
    installApp: string;
    installIOS: string;
    howToAndroid: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    gotIt: string;
    androidTitle: string;
    androidDesc: string;
    close: string;
  };
  offline: {
    banner: string;
  };
  footer: {
    tagline: string;
    contactMe: string;
    giveCoffee: string;
    languageLabel: string;
  };
  contact: {
    heading: string;
    subtitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    cancel: string;
    submit: string;
    sending: string;
    sentTitle: string;
    sentBody: string;
    done: string;
    errShortTitle: string;
    errShortMessage: string;
    errOffline: string;
  };
}

const EN: Translations = {
  brand: 'MindGrid',
  preparing: 'Preparing offline board...',
  nav: {
    play: 'Play',
    daily: 'Daily',
    dailyDone: 'Daily Done',
    history: 'History',
    themes: 'Themes',
    newPuzzle: 'New Puzzle',
    toDark: 'Switch to Dark theme',
    toLight: 'Switch to Light theme',
    pickColor: 'Choose theme color',
  },
  difficulty: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    expert: 'Expert',
  },
  board: {
    ariaLabel: 'Sudoku 9 by 9 board',
    pausedTitle: 'Game Paused',
    pausedBody: 'Timer is paused and digits are hidden.',
    resume: 'Resume',
    pauseTimer: 'Pause timer',
    resumeTimer: 'Resume timer',
    boardComplete: 'Board Complete',
    nextPuzzle: 'Next Puzzle',
    undosSuffix: 'undos',
    shortcuts: 'Shortcuts: Arrow keys to move · 1–9 to enter · N notes · Z undo · Space pause',
  },
  keypad: {
    undo: 'Undo',
    erase: 'Erase',
    notes: 'Notes',
    on: 'On',
    off: 'Off',
    reset: 'Reset',
    clear: 'Clear',
    done: 'done',
    left: 'left',
  },
  victory: {
    dailyChallenge: 'Daily Challenge',
    seed: 'Seed',
    puzzleSolved: 'Puzzle Solved',
    solveTime: 'Solve Time',
    undosUsed: 'Undos Used',
    dailyStreak: 'Daily Streak',
    adaptivePrefix: 'Adaptive Difficulty',
    adaptiveUp: (d) => `Fast recent solves — stepped up to ${d}`,
    adaptiveDown: (d) => `Steady pace — adjusted to ${d}`,
    nextPuzzleBtn: (d) => `Next Puzzle (${d})`,
    playDailyToday: "Play Today's Daily Puzzle",
    viewBoard: 'View Completed Board',
  },
  history: {
    title: 'Practice Log & Streak',
    subtitle: 'Stored offline on this device and ready to sync when cloud accounts arrive.',
    currentStreak: 'Current Streak',
    bestStreak: 'Best Streak',
    puzzlesSolved: 'Puzzles Solved',
    fastestSolve: 'Fastest Solve',
    dailySeed: 'Daily Seed',
    todaysDaily: (d) => `Today's Daily (${d})`,
    dailyDoneDesc: 'Completed today — streak updated.',
    dailyReadyDesc: 'Same deterministic board for everyone today.',
    done: 'Done',
    play: 'Play',
    flowCalibration: 'Flow Calibration',
    adaptiveTitle: 'Adaptive Difficulty',
    adaptiveDesc: (avg) => `Adjusts Next Puzzle tier from recent solve speed & undos (avg ${avg}).`,
    recentSolves: 'Recent Solves',
    totalCount: (c) => `${c} total`,
    emptyState: 'No completed puzzles yet. Finish a board to start your local streak and solve log.',
    colMode: 'Mode',
    colSeed: 'Seed',
    colTime: 'Time',
    colUndos: 'Undos',
    colDate: 'Date',
  },
  themes: {
    title: 'Themes, Language & App Install',
    subtitle: 'Switch language, customize your focus palette, upload an offline wallpaper, or install MindGrid.',
    languageSectionTitle: 'Language / زبان',
    languageSectionDesc: 'Choose your preferred interface language (switches layout direction automatically).',
    colorTheme: 'Color Theme',
    accentTitle: 'Theme Accent Color',
    accentDesc: 'Pick any accent color for buttons, highlights, and entered numbers.',
    customColor: 'Custom color',
    resetColor: 'Reset default',
    themeItems: {
      'minimal-light': {
        name: 'Minimalist Light',
        description: 'Clean warm-slate paper surface for focused daylight practice.',
      },
      'minimal-dark': {
        name: 'Minimalist Dark',
        description: 'Low-glare deep slate canvas ideal for evening concentration.',
      },
      playful: {
        name: 'Playful Color',
        description: 'Sunlit ivory with upbeat coral and mint accents.',
      },
    },
    customBgTitle: 'Custom Board Background',
    customBgDesc: 'Compressed and saved locally in IndexedDB — works completely offline.',
    saving: 'Saving...',
    changeImage: 'Change Image',
    uploadImage: 'Upload Image',
    remove: 'Remove',
    scrimPreview: 'Scrim preview',
    scrimContrast: 'Backdrop Scrim Contrast',
    scrimHint: 'Adjust dimness so board numerals remain sharp over bright photos.',
    gameplayPrefs: 'Gameplay Preferences',
    highlightConflictsTitle: 'Highlight Rule Conflicts',
    highlightConflictsDesc: 'Flag duplicate digits in a row, column, or 3x3 box.',
    soundTitle: 'Subtle Sound Effects',
    soundDesc: 'Soft chimes on placement, undo, and puzzle victory.',
    pwaTitle: 'Offline Android PWA',
    pwaDesc: 'Install MindGrid to your Android home screen for full-screen standalone play with cached puzzles and zero internet required.',
  },
  pwa: {
    installed: 'Installed on this device',
    installApp: 'Install App',
    installIOS: 'Install on iOS',
    howToAndroid: 'How to Install on Android',
    iosTitle: 'Add to Home Screen',
    iosStep1: 'Tap the Share button in Safari.',
    iosStep2: 'Scroll down and tap Add to Home Screen for full offline play.',
    gotIt: 'Got it',
    androidTitle: 'Install MindGrid Offline',
    androidDesc: 'Open this page in Chrome on Android and tap the browser menu (⋮) → Install app or Add to Home screen.',
    close: 'Close',
  },
  offline: {
    banner: 'Offline mode · Progress saved locally',
  },
  footer: {
    tagline: 'MindGrid Sudoku · Offline mind practice',
    contactMe: 'Contact Me',
    giveCoffee: 'Give Me Coffee',
    languageLabel: 'Language',
  },
  contact: {
    heading: 'Contact Me',
    subtitle: 'Send feedback or report an issue privately.',
    titleLabel: 'Title',
    titlePlaceholder: 'Subject or feedback title',
    messageLabel: 'Message',
    messagePlaceholder: 'Write your message...',
    cancel: 'Cancel',
    submit: 'Submit',
    sending: 'Sending...',
    sentTitle: 'Message sent',
    sentBody: 'Thank you for reaching out. Your note has been delivered.',
    done: 'Done',
    errShortTitle: 'Please enter a short title (at least 2 characters).',
    errShortMessage: 'Please enter a message (at least 5 characters).',
    errOffline: 'You appear to be offline. Please try again when connected.',
  },
};

const FA: Translations = {
  brand: 'مایندگرید',
  preparing: 'در حال آماده‌سازی جدول آفلاین...',
  nav: {
    play: 'بازی',
    daily: 'چالش روزانه',
    dailyDone: 'روزانه انجام شد',
    history: 'تاریخچه',
    themes: 'ظاهر و زبان',
    newPuzzle: 'جدول جدید',
    toDark: 'تغییر به حالت تیره',
    toLight: 'تغییر به حالت روشن',
    pickColor: 'انتخاب رنگ تم',
  },
  difficulty: {
    easy: 'آسان',
    medium: 'متوسط',
    hard: 'سخت',
    expert: 'حرفه‌ای',
  },
  board: {
    ariaLabel: 'جدول سودوکو ۹ در ۹',
    pausedTitle: 'بازی متوقف شد',
    pausedBody: 'زمان‌سنج متوقف شده و اعداد پنهان هستند.',
    resume: 'ادامه بازی',
    pauseTimer: 'توقف زمان‌سنج',
    resumeTimer: 'ادامه زمان‌سنج',
    boardComplete: 'جدول تکمیل شد',
    nextPuzzle: 'جدول بعدی',
    undosSuffix: 'بازگشت',
    shortcuts: 'میانبرها: کلیدهای جهت‌نما برای حرکت · ۱ تا ۹ برای عدد · N یادداشت · Z بازگشت · Space توقف',
  },
  keypad: {
    undo: 'بازگشت',
    erase: 'پاک کردن',
    notes: 'یادداشت',
    on: 'روشن',
    off: 'خاموش',
    reset: 'شروع مجدد',
    clear: 'پاک',
    done: 'کامل',
    left: 'مانده',
  },
  victory: {
    dailyChallenge: 'چالش روزانه',
    seed: 'کد جدول',
    puzzleSolved: 'آفرین! جدول حل شد',
    solveTime: 'زمان حل',
    undosUsed: 'تعداد بازگشت',
    dailyStreak: 'زنجیره روزانه',
    adaptivePrefix: 'سختی تطبیقی',
    adaptiveUp: (d) => `حل سریع و دقیق — سطح بعدی به ${d} ارتقا یافت`,
    adaptiveDown: (d) => `روند آرام — سطح بعدی به ${d} تنظیم شد`,
    nextPuzzleBtn: (d) => `جدول بعدی (${d})`,
    playDailyToday: 'بازی چالش روزانه امروز',
    viewBoard: 'مشاهده جدول تکمیل‌شده',
  },
  history: {
    title: 'گزارش تمرین و زنجیره',
    subtitle: 'به‌صورت آفلاین روی دستگاه شما ذخیره می‌شود و با اتصال ابر همگام‌سازی خواهد شد.',
    currentStreak: 'زنجیره فعلی',
    bestStreak: 'بهترین زنجیره',
    puzzlesSolved: 'جدول‌های حل‌شده',
    fastestSolve: 'سریع‌ترین حل',
    dailySeed: 'کد روزانه',
    todaysDaily: (d) => `چالش روزانه امروز (${d})`,
    dailyDoneDesc: 'امروز تکمیل شد — زنجیره روزانه به‌روز شد.',
    dailyReadyDesc: 'جدول یکسان امروز برای همه بازیکنان.',
    done: 'تکمیل شد',
    play: 'شروع',
    flowCalibration: 'تنظیم هوشمند',
    adaptiveTitle: 'سختی تطبیقی',
    adaptiveDesc: (avg) => `تنظیم خودکار سطح جدول بعدی بر اساس سرعت و تعداد بازگشت (میانگین ${avg}).`,
    recentSolves: 'حل‌های اخیر',
    totalCount: (c) => `مجموع ${c}`,
    emptyState: 'هنوز جدولی حل نکرده‌اید. یک جدول را تکمیل کنید تا زنجیره و گزارش شما ثبت شود.',
    colMode: 'سطح',
    colSeed: 'کد',
    colTime: 'زمان',
    colUndos: 'بازگشت',
    colDate: 'تاریخ',
  },
  themes: {
    title: 'پوسته، زبان و نصب برنامه',
    subtitle: 'زبان را تغییر دهید، رنگ‌بندی دلخواه یا تصویر پس‌زمینه انتخاب کنید و برنامه را نصب نمایید.',
    languageSectionTitle: 'زبان / Language',
    languageSectionDesc: 'زبان رابط کاربری را انتخاب کنید (چیدمان راست‌به‌چپ یا چپ‌به‌راست خودکار تنظیم می‌شود).',
    colorTheme: 'پوسته رنگی',
    accentTitle: 'رنگ اصلی تم',
    accentDesc: 'رنگ دلخواه خود را برای دکمه‌ها، خانه‌های انتخاب‌شده و اعداد انتخاب کنید.',
    customColor: 'رنگ دلخواه',
    resetColor: 'بازگشت به پیش‌فرض',
    themeItems: {
      'minimal-light': {
        name: 'روشن مینیمال',
        description: 'صفحه کاغذی روشن و آرام برای تمرکز در طول روز.',
      },
      'minimal-dark': {
        name: 'تیره مینیمال',
        description: 'پس‌زمینه تیره با نور ملایم، مناسب تمرین در شب.',
      },
      playful: {
        name: 'رنگارنگ و شاد',
        description: 'تم گرم و پرانرژی با رنگ‌های مرجانی و نعنایی.',
      },
    },
    customBgTitle: 'تصویر پس‌زمینه دلخواه',
    customBgDesc: 'به‌صورت فشرده و محلی ذخیره می‌شود و کاملاً آفلاین کار می‌کند.',
    saving: 'در حال ذخیره...',
    changeImage: 'تغییر تصویر',
    uploadImage: 'بارگذاری تصویر',
    remove: 'حذف',
    scrimPreview: 'پیش‌نمایش تیرگی',
    scrimContrast: 'میزان تیرگی روی پس‌زمینه',
    scrimHint: 'تیرگی را طوری تنظیم کنید که اعداد جدول روی عکس‌های روشن خوانا بمانند.',
    gameplayPrefs: 'تنظیمات بازی',
    highlightConflictsTitle: 'نمایش خطای تکراری',
    highlightConflictsDesc: 'اعداد تکراری در سطر، ستون یا مربع ۳×۳ را مشخص می‌کند.',
    soundTitle: 'افکت‌های صوتی ملایم',
    soundDesc: 'صدای کوتاه هنگام ثبت عدد، بازگشت و حل جدول.',
    pwaTitle: 'نصب نسخه آفلاین اندروید (PWA)',
    pwaDesc: 'مایندگرید را روی صفحه اصلی گوشی نصب کنید تا تمام‌صفحه و بدون نیاز به اینترنت بازی کنید.',
  },
  pwa: {
    installed: 'روی این دستگاه نصب شده است',
    installApp: 'نصب برنامه',
    installIOS: 'نصب در آیفون / آیپد',
    howToAndroid: 'راهنمای نصب در اندروید',
    iosTitle: 'افزودن به صفحه اصلی',
    iosStep1: 'دکمه Share را در مرورگر سافاری بزنید.',
    iosStep2: 'گزینه Add to Home Screen را انتخاب کنید تا آفلاین اجرا شود.',
    gotIt: 'متوجه شدم',
    androidTitle: 'نصب نسخه آفلاین مایندگرید',
    androidDesc: 'این صفحه را در کروم اندروید باز کنید، منوی مرورگر (⋮) را بزنید و گزینه Install app یا Add to Home screen را انتخاب کنید.',
    close: 'بستن',
  },
  offline: {
    banner: 'حالت آفلاین · پیشرفت شما محلی ذخیره می‌شود',
  },
  footer: {
    tagline: 'سودوکوی مایندگرید · تمرین ذهن آفلاین',
    contactMe: 'تماس با من',
    giveCoffee: 'حمایت با قهوه',
    languageLabel: 'زبان',
  },
  contact: {
    heading: 'تماس با من',
    subtitle: 'پیشنهاد یا گزارش مشکل خود را به‌صورت خصوصی ارسال کنید.',
    titleLabel: 'عنوان',
    titlePlaceholder: 'موضوع یا عنوان پیام',
    messageLabel: 'متن پیام',
    messagePlaceholder: 'پیام خود را بنویسید...',
    cancel: 'انصراف',
    submit: 'ارسال',
    sending: 'در حال ارسال...',
    sentTitle: 'پیام ارسال شد',
    sentBody: 'سپاسگزاریم. پیام شما با موفقیت ثبت و ارسال شد.',
    done: 'بستن',
    errShortTitle: 'لطفاً عنوانی با حداقل ۲ حرف وارد کنید.',
    errShortMessage: 'لطفاً پیامی با حداقل ۵ حرف بنویسید.',
    errOffline: 'به نظر می‌رسد آفلاین هستید. هنگام اتصال دوباره تلاش کنید.',
  },
};

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'fa', label: 'Persian (Farsi)', nativeLabel: 'فارسی' },
];

export function getTranslations(lang: LanguageCode): Translations {
  return lang === 'fa' ? FA : EN;
}
