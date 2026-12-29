'use client';

import React from 'react';
import { ArrowRight, BookMarked, CheckCircle2, RotateCcw } from 'lucide-react';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { AppView } from '@/components/layout/AppShell';

interface DashboardViewProps {
  onNavigate: (view: AppView) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const {
    completedModules,
    totalModules,
    progressPercent,
    lastVisitedModule,
    resetAllProgress,
  } = useProgress();

  const nextModuleId =
    CURRICULUM_MODULES.find((m) => !completedModules.includes(m.id))?.id ?? lastVisitedModule;

  return (
    <div className="mx-auto max-w-5xl space-y-12 pb-16">
      {/* Editorial Hero Section */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <p className="text-xs font-medium text-[var(--accent-primary)]">
          Interaktīvs mācību ceļvedis iesācējiem
        </p>

        <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Apgūstiet mākslīgā intelekta pamatus caur dzīviem 2D un 3D eksperimentiem
        </h1>

        <p className="reading-prose mt-4 text-[var(--text-muted)]">
          Katra tēma sākas ar saprotamu dzīves analoģiju latviešu valodā, turpinās interaktīvā 2D laboratorijā un 3D vizualizācijā, un ļauj pēc izvēles ieskatīties matemātikā un Python kodā — savā tempā un tieši pārlūkprogrammā.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'module', moduleId: nextModuleId })}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap"
          >
            <span>
              {completedModules.length === 0
                ? 'Sākt ar 1. moduli'
                : `Turpināt ar ${nextModuleId}. moduli`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'glossary' })}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] whitespace-nowrap"
          >
            <BookMarked className="h-4 w-4 text-[var(--accent-secondary)]" />
            <span>LV / EN Vārdnīca</span>
          </button>
        </div>

        {/* Module Progress Strip */}
        <div className="mt-8 border-t border-[var(--border-hairline)] pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Jūsu apguves progress
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Progress un personīgās piezīmes tiek saglabātas lokāli jūsu pārlūkprogrammā.
              </p>
            </div>
            <div className="text-right font-mono text-sm font-semibold text-[var(--accent-primary)] tabular-nums">
              {completedModules.length} / {totalModules} moduļi ({progressPercent}%)
            </div>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {completedModules.length > 0 && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={resetAllProgress}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--accent-error)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Atiestatīt lokālo progresu</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 9-Module Interactive Topics Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Mācību tēmas (1.–9. modulis)
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Katrā modulī iekļauta 2D smilškaste, 3D telpiskais modelis, Python koda piemērs un īsa pašpārbaude.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Apgūti {completedModules.length} no {totalModules} moduļiem
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CURRICULUM_MODULES.map((mod) => {
            const done = completedModules.includes(mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate({ type: 'module', moduleId: mod.id })}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-left transition-colors hover:border-[var(--accent-primary)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] tabular-nums">
                    <span>{String(mod.id).padStart(2, '0')}. modulis</span>
                    {done && <CheckCircle2 className="h-4 w-4 text-[var(--accent-secondary)]" />}
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                    {mod.titleLv}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {mod.titleEn}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                    {mod.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
                  <span>2D laboratorija · 3D skats</span>
                  <span className="font-medium text-[var(--accent-primary)] group-hover:underline">
                    Atvērt →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
