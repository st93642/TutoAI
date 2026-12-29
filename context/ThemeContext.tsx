'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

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
  bg: '#F7F8F5',
  surface: '#FFFFFF',
  subtle: '#EFF2EE',
  border: '#E3E7E2',
  text: '#1C242B',
  muted: '#52606D',
  primary: '#2B6CB0',
  secondary: '#2F7D6D',
  warm: '#B7791F',
  error: '#C53030',
  gridMain: '#CBD4CE',
  gridSub: '#E2E7E3',
  isDark: false,
};

export const DARK_PALETTE: ScenePalette = {
  bg: '#0F141B',
  surface: '#171E28',
  subtle: '#1E2734',
  border: '#283342',
  text: '#E6ECF2',
  muted: '#94A3B8',
  primary: '#63B3ED',
  secondary: '#5EEAD4',
  warm: '#F6AD55',
  error: '#FC8181',
  gridMain: '#334155',
  gridSub: '#1E293B',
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

const STORAGE_KEY = 'ai_pamati_theme_v1';

const DEFAULT_SETTINGS: ThemeSettings = {
  preference: 'light',
  fontScale: 'md',
  reducedMotion: null,
};

let cachedThemeRaw: string | null | undefined = undefined;
let cachedThemeSettings: ThemeSettings = DEFAULT_SETTINGS;
const themeListeners = new Set<() => void>();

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

function getThemeSnapshot(): ThemeSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedThemeRaw) {
      cachedThemeRaw = raw;
      cachedThemeSettings = parseThemeSettings(raw);
    }
    return cachedThemeSettings;
  } catch {
    return cachedThemeSettings;
  }
}

function getThemeServerSnapshot(): ThemeSettings {
  return DEFAULT_SETTINGS;
}

function subscribeTheme(cb: () => void): () => void {
  themeListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }
  return () => {
    themeListeners.delete(cb);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function updateThemeSettings(updater: (prev: ThemeSettings) => ThemeSettings) {
  const prev = getThemeSnapshot();
  const next = updater(prev);
  if (next === prev) return;
  const serialized = JSON.stringify(next);
  cachedThemeRaw = serialized;
  cachedThemeSettings = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  themeListeners.forEach((cb) => cb());
}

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
  const settings = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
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

  const preference = settings.preference;
  const fontScale = settings.fontScale;
  const reducedMotion = settings.reducedMotion ?? systemReducedMotion;

  const resolvedTheme: ResolvedTheme =
    preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.fontScale = fontScale;
    root.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
  }, [resolvedTheme, fontScale, reducedMotion]);

  const setPreference = useCallback((pref: ThemePreference) => {
    updateThemeSettings((prev) => ({ ...prev, preference: pref }));
  }, []);

  const setFontScale = useCallback((scale: FontScale) => {
    updateThemeSettings((prev) => ({ ...prev, fontScale: scale }));
  }, []);

  const setReducedMotion = useCallback((reduced: boolean) => {
    updateThemeSettings((prev) => ({ ...prev, reducedMotion: reduced }));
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
