'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { createLocalStore } from '@/lib/local-store';
import { DEFAULT_STATE, parseProgress, type ProgressState } from '@/lib/progress';

interface ProgressContextValue extends ProgressState {
  storageError: boolean;
  totalModules: number;
  progressPercent: number;
  toggleModuleComplete: (moduleId: number) => void;
  markModuleComplete: (moduleId: number) => void;
  saveMiniQuizScore: (moduleId: number, score: number, total: number) => void;
  saveStudyNote: (moduleId: number, note: string) => void;
  setLastVisitedModule: (moduleId: number) => void;
  resetAllProgress: () => void;
}

const progress = createLocalStore('ai_pamati_progress_v1', DEFAULT_STATE, parseProgress);

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { value: state, storageError } = useSyncExternalStore(
    progress.subscribe,
    progress.getSnapshot,
    progress.getServerSnapshot
  );

  const toggleModuleComplete = useCallback((moduleId: number) => {
    progress.update((prev) => {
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
    progress.update((prev) => {
      if (prev.completedModules.includes(moduleId)) return prev;
      return {
        ...prev,
        completedModules: [...prev.completedModules, moduleId].sort((a, b) => a - b),
      };
    });
  }, []);

  const saveMiniQuizScore = useCallback((moduleId: number, score: number, total: number) => {
    progress.update((prev) => ({
      ...prev,
      miniQuizPassed: {
        ...prev.miniQuizPassed,
        [moduleId]: { score, total },
      },
    }));
  }, []);

  const saveStudyNote = useCallback((moduleId: number, note: string) => {
    progress.update((prev) => ({
      ...prev,
      studyNotes: {
        ...prev.studyNotes,
        [moduleId]: note,
      },
    }));
  }, []);

  const setLastVisitedModule = useCallback((moduleId: number) => {
    progress.update((prev) =>
      prev.lastVisitedModule === moduleId ? prev : { ...prev, lastVisitedModule: moduleId }
    );
  }, []);

  const resetAllProgress = useCallback(() => {
    progress.update(() => DEFAULT_STATE);
  }, []);

  const totalModules = CURRICULUM_MODULES.length;
  const progressPercent = Math.round((state.completedModules.length / totalModules) * 100);

  const value = useMemo<ProgressContextValue>(
    () => ({
      ...state,
      storageError,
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
      storageError,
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
