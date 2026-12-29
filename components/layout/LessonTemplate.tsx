'use client';

import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Lightbulb,
  Sliders,
  Box,
} from 'lucide-react';
import { CurriculumModule } from '@/data/curriculum';
import { GLOSSARY_MAP } from '@/data/glossary';
import { useProgress } from '@/context/ProgressContext';
import { GlossaryTerm } from '@/components/common/GlossaryTerm';
import { CodeMathDrawer } from '@/components/layout/CodeMathDrawer';
import { PracticeQuiz } from '@/components/common/PracticeQuiz';
import { ConceptCards } from '@/components/common/ConceptCards';
import { AI_ACT_SOURCE, LESSON_SOURCES } from '@/data/lesson-sources';

interface LessonTemplateProps {
  moduleData: CurriculumModule;
  lab2d: React.ReactNode;
  scene3d: React.ReactNode;
  onNavigateModule: (moduleId: number) => void;
  onGoDashboard: () => void;
}

export function LessonTemplate({
  moduleData,
  lab2d,
  scene3d,
  onNavigateModule,
  onGoDashboard,
}: LessonTemplateProps) {
  const {
    completedModules,
    toggleModuleComplete,
    studyNotes,
    saveStudyNote,
    setLastVisitedModule,
  } = useProgress();

  const isCompleted = completedModules.includes(moduleData.id);

  useEffect(() => {
    setLastVisitedModule(moduleData.id);
  }, [moduleData.id, setLastVisitedModule]);

  return (
    <article className="mx-auto max-w-5xl space-y-10 pb-16">
      {/* Module Editorial Header */}
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums">
            <span className="font-semibold text-[var(--accent-primary)]">
              {String(moduleData.id).padStart(2, '0')}. modulis
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleModuleComplete(moduleData.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              isCompleted
                ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Circle className="h-4 w-4 text-[var(--text-muted)]" />
            )}
            <span>{isCompleted ? 'Modulis apgūts' : 'Atzīmēt kā apgūtu'}</span>
          </button>
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {moduleData.titleLv}
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
          {moduleData.titleEn}
        </p>

        <p className="reading-prose mt-4 text-[var(--text-muted)]">{moduleData.summary}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-muted)]">
          {moduleData.subtopics.map((topic, idx) => (
            <span key={topic} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span>{topic}</span>
            </span>
          ))}
        </div>
        <a href="#practice-quiz" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-primary)] underline underline-offset-4">
          <ClipboardCheck className="h-4 w-4" /> Pāriet uz pašpārbaudi
        </a>
      </header>

      {/* STEP 1: Everyday Analogy First */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-warm)]">
          <Lightbulb className="h-4 w-4" />
          <span>1. solis · Kā tas strādā dzīvē?</span>
        </div>
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
          {moduleData.analogyTitle}
        </h2>
        <div className="reading-prose space-y-3.5 text-[var(--text-primary)]">
          {moduleData.analogyParagraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {/* Interactive LV/EN Key Terms */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Galvenie termini (uzvediet kursoru vai noklikšķiniet tulkojumam LV ↔ EN):
          </p>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {moduleData.glossaryIds.map((gid) => {
              const entry = GLOSSARY_MAP[gid];
              if (!entry) return null;
              return (
                <GlossaryTerm key={gid} id={gid}>
                  {entry.lv}
                </GlossaryTerm>
              );
            })}
          </div>
        </div>
      </section>

      <ConceptCards moduleId={moduleData.id} />

      {/* STEP 2: Interactive 2D Lab */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-primary)]">
          <Sliders className="h-4 w-4" />
          <span>2. solis · Interaktīvā 2D laboratorija</span>
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            {moduleData.lab2dTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-muted)]">
            {moduleData.lab2dPrompt}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
          {lab2d}
        </div>
      </section>

      {/* STEP 3: Interactive 3D Intuition Scene */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-secondary)]">
          <Box className="h-4 w-4" />
          <span>3. solis · 3D telpiskā intuīcija</span>
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            {moduleData.scene3dTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-muted)]">
            {moduleData.scene3dPrompt}
          </p>
        </div>
        {scene3d}
      </section>

      {/* STEP 4: Collapsible Math & Python */}
      <CodeMathDrawer
        mathTitle={moduleData.mathTitle}
        mathLines={moduleData.mathLines}
        pythonTitle={moduleData.pythonTitle}
        pythonCode={moduleData.pythonCode}
      />

      <aside className="space-y-2 border-l-2 border-[var(--accent-primary)] pl-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Papildu avoti</h2>
        <a className="block text-sm text-[var(--accent-primary)] underline underline-offset-2"
          href={LESSON_SOURCES[moduleData.id].url} target="_blank" rel="noreferrer">
          {LESSON_SOURCES[moduleData.id].title}
        </a>
        {moduleData.id === 9 && <a className="block text-sm text-[var(--accent-primary)] underline underline-offset-2"
          href={AI_ACT_SOURCE} target="_blank" rel="noreferrer">EUR-Lex · ES MI akts</a>}
      </aside>

      {/* STEP 5: Quick Self-Check & Practice */}
      <section id="practice-quiz" className="scroll-mt-24 space-y-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-primary)]">
          <ClipboardCheck className="h-4 w-4" />
          <span>5. solis · Ātrā pašpārbaude un prakses uzdevums</span>
        </div>

        <PracticeQuiz module={moduleData} />

        {/* Practice Scratchpad */}
        <div className="border-t border-[var(--border-hairline)] pt-5">
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Prakses uzdevums: {moduleData.independentTaskTitle}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
            {moduleData.independentTaskPrompt}
          </p>
          <textarea
            value={studyNotes[moduleData.id] ?? ''}
            onChange={(e) => saveStudyNote(moduleData.id, e.target.value)}
            rows={3}
            placeholder="Ierakstiet savas atbildes vai piezīmes (saglabājas lokāli pārlūkprogrammā)..."
            className="mt-3 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </section>

      {/* Bottom Module Prev/Next Navigation */}
      <nav className="flex items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6">
        {moduleData.id > 1 ? (
          <button
            type="button"
            onClick={() => onNavigateModule(moduleData.id - 1)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{moduleData.id - 1}. modulis</span>
          </button>
        ) : (
          <span />
        )}

        {moduleData.id < 9 ? (
          <button
            type="button"
            onClick={() => onNavigateModule(moduleData.id + 1)}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <span>Nākamais: {moduleData.id + 1}. modulis</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoDashboard}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-secondary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <span>Atgriezties pārskatā</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </nav>
    </article>
  );
}
