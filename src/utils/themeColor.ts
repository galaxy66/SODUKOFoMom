import type { ThemeId } from '../types/sudoku';

export const DEFAULT_THEME_ACCENTS: Record<ThemeId, string> = {
  'minimal-light': '#2563EB',
  'minimal-dark': '#60A5FA',
  playful: '#F97316',
};

export const PRESET_ACCENT_COLORS: string[] = [
  '#2563EB', // Blue
  '#7C3AED', // Violet
  '#E11D48', // Rose
  '#F97316', // Orange
  '#10B981', // Emerald
  '#0D9488', // Teal
  '#D97706', // Amber
  '#4F46E5', // Indigo
];

export function normalizeHexColor(hex: string | null | undefined, fallback: string): string {
  if (!hex) return fallback;
  const cleaned = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
    return cleaned.toUpperCase();
  }
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function getRelativeLuminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getEffectiveAccent(theme: ThemeId, customAccent?: string | null): string {
  return normalizeHexColor(customAccent, DEFAULT_THEME_ACCENTS[theme]);
}

export function applyAccentCssVars(theme: ThemeId, customAccent?: string | null): string {
  const accent = getEffectiveAccent(theme, customAccent);
  const rgb = hexToRgb(accent);
  const lum = getRelativeLuminance(rgb);
  const fg = lum > 0.42 ? '#0F172A' : '#FFFFFF';
  const isDark = theme === 'minimal-dark';

  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--accent', accent);
  rootStyle.setProperty('--accent-fg', fg);
  rootStyle.setProperty('--accent-soft', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isDark ? 0.22 : 0.12})`);
  rootStyle.setProperty('--accent-mid', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isDark ? 0.34 : 0.22})`);
  rootStyle.setProperty('--accent-ring', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.32)`);
  rootStyle.setProperty('--accent-border', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.55)`);
  return accent;
}
