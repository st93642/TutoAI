import { CURRICULUM_MODULES } from '../data/curriculum';

export interface ProgressState {
  completedModules: number[];
  miniQuizPassed: Record<number, { score: number; total: number }>;
  studyNotes: Record<number, string>;
  lastVisitedModule: number | null;
}

export const DEFAULT_STATE: ProgressState = {
  completedModules: [],
  miniQuizPassed: {},
  studyNotes: {},
  lastVisitedModule: null,
};

const moduleIds = CURRICULUM_MODULES.map((lesson) => lesson.id);

export function parseProgress(raw: string | null): ProgressState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const completed = parsed.completedModules;
    const studyNotes: ProgressState['studyNotes'] = {};
    const miniQuizPassed: ProgressState['miniQuizPassed'] = {};
    for (const id of moduleIds) {
      const note = parsed.studyNotes?.[id];
      if (typeof note === 'string') studyNotes[id] = note;
      const result = parsed.miniQuizPassed?.[id];
      if (result && Number.isInteger(result.total) && result.total > 0 &&
          Number.isInteger(result.score) && result.score >= 0 && result.score <= result.total) {
        miniQuizPassed[id] = { score: result.score, total: result.total };
      }
    }
    return {
      completedModules: Array.isArray(completed) ? moduleIds.filter((id) => completed.includes(id)) : [],
      studyNotes,
      miniQuizPassed,
      lastVisitedModule: moduleIds.find((id) => id === parsed.lastVisitedModule) ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function nextLesson({ completedModules, lastVisitedModule }: ProgressState) {
  if (lastVisitedModule && !completedModules.includes(lastVisitedModule)) return lastVisitedModule;
  return moduleIds.find((id) => !completedModules.includes(id)) ?? lastVisitedModule ?? 1;
}
