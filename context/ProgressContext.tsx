'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { CURRICULUM_MODULES } from '@/data/curriculum';

interface ProgressState {
  completedModules: number[];
  miniQuizPassed: Record<number, { score: number; total: number }>;
  studyNotes: Record<number, string>;
  lastVisitedModule: number;
}

interface ProgressContextValue extends ProgressState {
  totalModules: number;
  progressPercent: number;
  toggleModuleComplete: (moduleId: number) => void;
  markModuleComplete: (moduleId: number) => void;
  saveMiniQuizScore: (moduleId: number, score: number, total: number) => void;
  saveStudyNote: (moduleId: number, note: string) => void;
  setLastVisitedModule: (moduleId: number) => void;
  resetAllProgress: () => void;
}

const STORAGE_KEY = 'ai_pamati_progress_v1';

const DEFAULT_STATE: ProgressState = {
  completedModules: [],
  miniQuizPassed: {},
  studyNotes: {},
  lastVisitedModule: 1,
};

let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: ProgressState = DEFAULT_STATE;
const progressListeners = new Set<() => void>();

function parseProgress(raw: string | null): ProgressState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      miniQuizPassed:
        parsed.miniQuizPassed && typeof parsed.miniQuizPassed === 'object'
          ? parsed.miniQuizPassed
          : {},
      studyNotes:
        parsed.studyNotes && typeof parsed.studyNotes === 'object' ? parsed.studyNotes : {},
      lastVisitedModule:
        typeof parsed.lastVisitedModule === 'number' ? parsed.lastVisitedModule : 1,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getProgressSnapshot(): ProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSnapshot = parseProgress(raw);
    }
    return cachedSnapshot;
  } catch {
    return cachedSnapshot;
  }
}

function getProgressServerSnapshot(): ProgressState {
  return DEFAULT_STATE;
}

function subscribeProgress(callback: () => void): () => void {
  progressListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }
  return () => {
    progressListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function updateProgressStore(updater: (prev: ProgressState) => ProgressState) {
  const prev = getProgressSnapshot();
  const next = updater(prev);
  if (next === prev) return;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  progressListeners.forEach((cb) => cb());
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot
  );

  const toggleModuleComplete = useCallback((moduleId: number) => {
    updateProgressStore((prev) => {
      const exists = prev.completedModules.includes(moduleId);
      return {
        ...prev,
        completedModules: exists
          ? prev.completedModules.filter((id) => id !== moduleId)
          : [...prev.completedModules, moduleId].sort((a, b) => a - b),
      };
    });
  }, []);

  const markModuleComplete = useCallback((moduleId: number) => {
    updateProgressStore((prev) => {
      if (prev.completedModules.includes(moduleId)) return prev;
      return {
        ...prev,
        completedModules: [...prev.completedModules, moduleId].sort((a, b) => a - b),
      };
    });
  }, []);

  const saveMiniQuizScore = useCallback((moduleId: number, score: number, total: number) => {
    updateProgressStore((prev) => ({
      ...prev,
      miniQuizPassed: {
        ...prev.miniQuizPassed,
        [moduleId]: { score, total },
      },
    }));
  }, []);

  const saveStudyNote = useCallback((moduleId: number, note: string) => {
    updateProgressStore((prev) => ({
      ...prev,
      studyNotes: {
        ...prev.studyNotes,
        [moduleId]: note,
      },
    }));
  }, []);

  const setLastVisitedModule = useCallback((moduleId: number) => {
    updateProgressStore((prev) =>
      prev.lastVisitedModule === moduleId ? prev : { ...prev, lastVisitedModule: moduleId }
    );
  }, []);

  const resetAllProgress = useCallback(() => {
    cachedRaw = null;
    cachedSnapshot = DEFAULT_STATE;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    progressListeners.forEach((cb) => cb());
  }, []);

  const totalModules = CURRICULUM_MODULES.length;
  const progressPercent = Math.round((state.completedModules.length / totalModules) * 100);

  const value = useMemo<ProgressContextValue>(
    () => ({
      ...state,
      totalModules,
      progressPercent,
      toggleModuleComplete,
      markModuleComplete,
      saveMiniQuizScore,
      saveStudyNote,
      setLastVisitedModule,
      resetAllProgress,
    }),
    [
      state,
      totalModules,
      progressPercent,
      toggleModuleComplete,
      markModuleComplete,
      saveMiniQuizScore,
      saveStudyNote,
      setLastVisitedModule,
      resetAllProgress,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
