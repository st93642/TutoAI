'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { THEME_KEY } from '@/lib/theme-init';
import { createLocalStore } from '@/lib/local-store';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type FontScale = 'sm' | 'md' | 'lg';

export interface ScenePalette {
  bg: string;
  surface: string;
  subtle: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  secondary: string;
  warm: string;
  error: string;
  gridMain: string;
  gridSub: string;
  isDark: boolean;
}

export const LIGHT_PALETTE: ScenePalette = {
  bg: '#f8f9fd',
  surface: '#FFFFFF',
  subtle: '#eceef6',
  border: '#e4e6f0',
  text: '#181c35',
  muted: '#59627a',
  primary: '#5a43d9',
  secondary: '#087661',
  warm: '#98570c',
  error: '#C53030',
  gridMain: '#cfd4e4',
  gridSub: '#e4e6f0',
  isDark: false,
};

export const DARK_PALETTE: ScenePalette = {
  bg: '#10111e',
  surface: '#191c30',
  subtle: '#252941',
  border: '#343854',
  text: '#E6ECF2',
  muted: '#b1b8cf',
  primary: '#b4a7ff',
  secondary: '#5EEAD4',
  warm: '#F6AD55',
  error: '#FC8181',
  gridMain: '#3c4266',
  gridSub: '#252941',
  isDark: true,
};

interface ThemeSettings {
  preference: ThemePreference;
  fontScale: FontScale;
  reducedMotion: boolean | null;
}

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  palette: ScenePalette;
  fontScale: FontScale;
  reducedMotion: boolean;
  setPreference: (pref: ThemePreference) => void;
  setFontScale: (scale: FontScale) => void;
  setReducedMotion: (reduced: boolean) => void;
}

const DEFAULT_SETTINGS: ThemeSettings = {
  preference: 'light',
  fontScale: 'md',
  reducedMotion: null,
};

function parseThemeSettings(raw: string | null): ThemeSettings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
    return {
      preference:
        parsed.preference === 'light' ||
        parsed.preference === 'dark' ||
        parsed.preference === 'system'
          ? parsed.preference
          : 'light',
      fontScale:
        parsed.fontScale === 'sm' || parsed.fontScale === 'md' || parsed.fontScale === 'lg'
          ? parsed.fontScale
          : 'md',
      reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : null,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const theme = createLocalStore(THEME_KEY, DEFAULT_SETTINGS, parseThemeSettings);

function subscribeMediaQuery(query: string) {
  return (callback: () => void) => {
    if (typeof window === 'undefined') return () => {};
    const mql = window.matchMedia(query);
    mql.addEventListener('change', callback);
    return () => mql.removeEventListener('change', callback);
  };
}

const subscribeSystemDark = subscribeMediaQuery('(prefers-color-scheme: dark)');
const subscribeSystemMotion = subscribeMediaQuery('(prefers-reduced-motion: reduce)');

function getSystemDarkSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getSystemMotionSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getFalseServerSnapshot(): boolean {
  return false;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    theme.subscribe,
    theme.getSnapshot,
    theme.getServerSnapshot
  );
  const systemDark = useSyncExternalStore(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    getFalseServerSnapshot
  );
  const systemReducedMotion = useSyncExternalStore(
    subscribeSystemMotion,
    getSystemMotionSnapshot,
    getFalseServerSnapshot
  );

  const { value: settings } = snapshot;
  const preference = settings.preference;
  const fontScale = settings.fontScale;
  const reducedMotion = settings.reducedMotion ?? systemReducedMotion;

  const resolvedTheme: ResolvedTheme =
    preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;

  useLayoutEffect(() => {
    // Keep the pre-paint settings until React reads the client store.
    if (snapshot === theme.getServerSnapshot()) return;
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.fontScale = fontScale;
    root.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
  }, [snapshot, resolvedTheme, fontScale, reducedMotion]);

  const setPreference = useCallback((pref: ThemePreference) => {
    theme.update((prev) => ({ ...prev, preference: pref }));
  }, []);

  const setFontScale = useCallback((scale: FontScale) => {
    theme.update((prev) => ({ ...prev, fontScale: scale }));
  }, []);

  const setReducedMotion = useCallback((reduced: boolean) => {
    theme.update((prev) => ({ ...prev, reducedMotion: reduced }));
  }, []);

  const palette = resolvedTheme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme,
      palette,
      fontScale,
      reducedMotion,
      setPreference,
      setFontScale,
      setReducedMotion,
    }),
    [
      preference,
      resolvedTheme,
      palette,
      fontScale,
      reducedMotion,
      setPreference,
      setFontScale,
      setReducedMotion,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
