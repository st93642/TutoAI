'use client';

import React, { useEffect, useState } from 'react';
import { LessonNavigation } from './LessonNavigation';
import { TopicIcon } from '@/components/common/TopicIcon';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  BookOpenText,
  ListChecks,
  ExternalLink,
  Lightbulb,
  Sliders,
  Box,
} from 'lucide-react';
import { CURRICULUM_MODULES, CurriculumModule, getModuleById } from '@/data/curriculum';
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
}

export function LessonTemplate({
  moduleData,
  lab2d,
  scene3d,
}: LessonTemplateProps) {
  const {
    completedModules,
    toggleModuleComplete,
    studyNotes,
    storageError,
    saveStudyNote,
    setLastVisitedModule,
  } = useProgress();

  const previous = getModuleById(moduleData.id - 1);
  const next = getModuleById(moduleData.id + 1);
  const [codeOpen, setCodeOpen] = useState(false);
  const isCompleted = completedModules.includes(moduleData.id);

  useEffect(() => {
    setLastVisitedModule(moduleData.id);
  }, [moduleData.id, setLastVisitedModule]);

  useEffect(() => {
    const followHash = () => {
      if (window.location.hash === '#code') setCodeOpen(true);
    };
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);

  return (
    <article id="intro" className="lesson mx-auto max-w-5xl pb-12">
      <header className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <TopicIcon moduleId={moduleData.id} />
            <span className="text-sm font-semibold text-[var(--text-muted)] tabular-nums">
              {moduleData.id}. modulis no {CURRICULUM_MODULES.length}
            </span>
          </div>
          <button
            type="button"
            aria-pressed={isCompleted}
            onClick={() => toggleModuleComplete(moduleData.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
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

        <h1 className="mt-4 text-[1.7rem] leading-tight font-bold tracking-tight sm:text-4xl">
          {moduleData.titleLv}
        </h1>
        <p lang="en" className="mt-1.5 text-base text-[var(--text-muted)]">
          {moduleData.titleEn}
        </p>

        <p className="mt-4 max-w-[86ch] text-[length:var(--reading-size)] leading-relaxed">{moduleData.summary}</p>
      </header>

      <LessonNavigation openCode={() => setCodeOpen(true)} />

      <section className="grid items-start gap-6 md:grid-cols-[minmax(0,1.9fr)_minmax(16rem,1fr)] xl:gap-10">
        <div>
          <div className="lesson-step text-[var(--accent-warm)]">
            <Lightbulb size={17} /> 1. solis · Piemērs no dzīves
          </div>
          <h2 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
            {moduleData.analogyTitle}
          </h2>
          <div className="reading-prose mt-4 space-y-3.5">
            {moduleData.analogyParagraphs.map((para) => <p key={para}>{para}</p>)}
          </div>
        </div>

        <aside className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <h3 className="flex items-center gap-2 font-bold">
            <ListChecks size={19} className="text-[var(--accent-primary)]" /> Moduļa tēmas
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-[0.95rem] leading-snug text-[var(--text-muted)] marker:text-[var(--accent-primary)]">
            {moduleData.subtopics.map((topic) => <li key={topic} className="pl-1 wrap-anywhere">{topic}</li>)}
          </ul>
          <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
            <h3 className="flex items-center gap-2 font-bold">
              <BookOpenText size={18} className="text-[var(--accent-primary)]" /> Galvenie termini
            </h3>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.95rem]">
              {moduleData.glossaryIds.map((id) => <GlossaryTerm key={id} id={id} />)}
            </div>
            <Link href={`/vardnica?modulis=${moduleData.id}`} className="mt-3 inline-flex items-center gap-1 py-1 text-sm font-semibold text-[var(--accent-primary)] hover:underline">
              Skatīt vārdnīcā <ArrowRight size={15} />
            </Link>
          </div>
        </aside>
      </section>

      <ConceptCards moduleId={moduleData.id} />

      {/* STEP 2: Interactive 2D Lab */}
      <section id="lab" className="space-y-3.5">
        <div className="lesson-step text-[var(--accent-primary)]">
          <Sliders className="h-4 w-4" />
          <span>2. solis · Interaktīvā 2D laboratorija</span>
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {moduleData.lab2dTitle}
          </h2>
          <p className="mt-2 max-w-[80ch] text-base leading-relaxed text-[var(--text-muted)]">
            {moduleData.lab2dPrompt}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
          {lab2d}
        </div>
      </section>

      {/* STEP 3: Interactive 3D Intuition Scene */}
      <section id="scene" className="space-y-3.5">
        <div className="lesson-step text-[var(--accent-secondary)]">
          <Box className="h-4 w-4" />
          <span>3. solis · 3D vizualizācija</span>
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {moduleData.scene3dTitle}
          </h2>
          <p className="mt-2 max-w-[80ch] text-base leading-relaxed text-[var(--text-muted)]">
            {moduleData.scene3dPrompt}
          </p>
        </div>
        {scene3d}
      </section>

      {/* STEP 4: Collapsible Math & Python */}
      <CodeMathDrawer
        expanded={codeOpen}
        onToggle={() => setCodeOpen(!codeOpen)}
        mathTitle={moduleData.mathTitle}
        mathLines={moduleData.mathLines}
        pythonTitle={moduleData.pythonTitle}
        pythonCode={moduleData.pythonCode}
      />

      <aside className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Papildu avoti</h2>
        <a className="inline-flex items-center gap-1.5 text-[0.95rem] text-[var(--accent-primary)] hover:underline"
          href={LESSON_SOURCES[moduleData.id].url} target="_blank" rel="noreferrer">
          {LESSON_SOURCES[moduleData.id].title} <ExternalLink size={14} />
        </a>
        {moduleData.id === 9 && <a className="inline-flex items-center gap-1.5 text-[0.95rem] text-[var(--accent-primary)] hover:underline"
          href={AI_ACT_SOURCE} target="_blank" rel="noreferrer">EUR-Lex · ES MI akts <ExternalLink size={14} /></a>}
      </aside>

      {/* STEP 5: Quick Self-Check & Practice */}
      <section id="practice-quiz" className="space-y-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-7">
        <div className="lesson-step text-[var(--accent-primary)]">
          <ClipboardCheck className="h-4 w-4" />
          <span>5. solis · Pašpārbaude</span>
        </div>

        <PracticeQuiz module={moduleData} />

        {/* Practice Scratchpad */}
        <div className="border-t border-[var(--border-hairline)] pt-5">
          <h3 className="text-base font-bold">
            Prakses uzdevums · {moduleData.independentTaskTitle}
          </h3>
          <p className="mt-2 text-base leading-relaxed text-[var(--text-muted)]">
            {moduleData.independentTaskPrompt}
          </p>
          <textarea
            aria-label="Prakses piezīmes"
            value={studyNotes[moduleData.id] ?? ''}
            onChange={(e) => saveStudyNote(moduleData.id, e.target.value)}
            rows={3}
            placeholder="Ierakstiet savas atbildes vai piezīmes…"
            className="form-field mt-3 bg-[var(--bg-page)]"
          />
          <p className={`mt-1 text-sm ${storageError ? 'text-[var(--accent-error)]' : 'text-[var(--text-muted)]'}`} role="status">
            {storageError ? 'Neizdevās saglabāt piezīmes. Nokopējiet tās pirms lapas pārlādes.' : studyNotes[moduleData.id] ? 'Saglabāts šajā pārlūkprogrammā' : 'Piezīmes automātiski saglabājas šajā pārlūkprogrammā.'}
          </p>
        </div>
      </section>

      <nav aria-label="Citi moduļi" className="lesson-footer flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-6">
        {previous && (
          <Link href={`/moduli/${previous.slug}`} title={previous.titleLv} className="inline-flex items-center gap-2 py-3 text-sm font-semibold hover:text-[var(--accent-primary)]">
            <ArrowLeft size={17} /> {previous.id}. modulis
          </Link>
        )}
        <Link href={next ? `/moduli/${next.slug}` : '/'} title={next?.titleLv} className="primary-link ml-auto">
          {next ? `Tālāk uz ${next.id}. moduli` : 'Atgriezties pārskatā'} <ArrowRight size={17} />
        </Link>
      </nav>
    </article>
  );
}
