'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ImageIcon, RotateCcw, X } from 'lucide-react';
import type { CurriculumModule } from '@/data/curriculum';
import { getPracticeQuestions } from '@/data/quiz-bank';
import { useProgress } from '@/context/ProgressContext';
import { QuizVisual } from './QuizVisual';

const originalVisuals: Record<string, string> = {
  'm1-q2': 'ai-map',
  'm2-q1': 'search-cost',
  'm3-q2': 'logic-quantifiers',
  'm4-q2': 'bayes-network',
  'm5-q1': 'fuzzy-curve',
  'm7-q2': 'cnn-filter',
  'm8-q1': 'cosine-vectors',
};

export function PracticeQuiz({ module }: { module: CurriculumModule }) {
  const { saveMiniQuizScore, markModuleComplete, completedModules } = useProgress();
  const questions = [...module.miniQuiz, ...getPracticeQuestions(module.id)];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [verified, setVerified] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const questionHeading = useRef<HTMLLegendElement>(null);
  const quizTop = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const focusQuestion = useRef(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const question = questions[index];
  const visual = question.visual ?? originalVisuals[question.id];
  const chosen = answers[question.id];
  const checked = Boolean(verified[question.id]);
  const correctAnswer = chosen === question.correctIndex;
  const verifiedCount = Object.keys(verified).length;
  const score = questions.filter(q => verified[q.id] && answers[q.id] === q.correctIndex).length;

  useLayoutEffect(() => {
    if (!finished && !focusQuestion.current) return;
    const heading = finished ? resultHeading : questionHeading;
    heading.current?.focus({ preventScroll: true });
    quizTop.current?.scrollIntoView({ block: 'start' });
    focusQuestion.current = false;
  }, [index, finished]);

  useLayoutEffect(() => {
    actions.current?.scrollIntoView({ block: 'nearest' });
  }, [verified]);

  function navigate(next: number) {
    focusQuestion.current = true;
    setIndex(next);
  }

  function finish() {
    saveMiniQuizScore(module.id, score, questions.length);
    if (score === questions.length) markModuleComplete(module.id);
    setFinished(true);
  }

  function reset() {
    focusQuestion.current = true;
    setIndex(0);
    setAnswers({});
    setVerified({});
    setFinished(false);
  }

  if (finished) {
    return (
      <div ref={quizTop} className="space-y-5">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-[var(--bg-page)] p-5 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-full bg-[var(--accent-primary-soft)] font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">
            {score}/{questions.length}
            <span className="text-sm font-semibold">{Math.round(100 * score / questions.length)}%</span>
          </div>
          <div>
            <h3 ref={resultHeading} tabIndex={-1} className="text-xl font-bold outline-none">Pašpārbaude pabeigta</h3>
            <p className="mt-1 text-[var(--text-muted)]">
              {score === questions.length
                ? 'Visas atbildes ir pareizas!'
                : 'Pārskatiet atbildes un skaidrojumus vai mēģiniet vēlreiz.'}
              {completedModules.includes(module.id) && ' Modulis atzīmēts kā apgūts.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="primary-link" onClick={reset}><RotateCcw size={17} />Mēģināt vēlreiz</button>
          <button type="button" className="quiz-secondary" onClick={() => { navigate(0); setFinished(false); }}>
            Pārskatīt atbildes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={quizTop} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-muted)] tabular-nums">
        <span className="font-semibold">Jautājums {index + 1} no {questions.length}</span>
        <span>Pārbaudīti {verifiedCount}/{questions.length}</span>
        <div className="flex w-full gap-1.5" aria-hidden="true">
          {questions.map((q, i) => (
            <span key={q.id} className={`h-1.5 flex-1 rounded-full ${
              verified[q.id]
                ? answers[q.id] === q.correctIndex ? 'bg-[var(--accent-secondary)]' : 'bg-[var(--accent-error)]'
                : i === index ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-subtle)]'
            }`} />
          ))}
        </div>
      </div>

      <fieldset key={question.id}>
        <legend ref={questionHeading} tabIndex={-1} className="mb-4 max-w-[72ch] outline-none text-[1.12rem] leading-snug font-semibold sm:text-xl">
          {question.question}
        </legend>
        {visual && (
          <details className="group mb-3">
            <summary className="mb-2 inline-flex min-h-9 cursor-pointer list-none items-center gap-2 text-[0.95rem] font-semibold text-[var(--accent-primary)]">
              <ImageIcon size={17} /> Vizuālā norāde <ChevronDown size={16} className="group-open:rotate-180" />
            </summary>
            <QuizVisual id={visual} />
          </details>
        )}
        <div className="space-y-2.5">
          {question.options.map((option, i) => {
            const active = chosen === i;
            const correct = checked && i === question.correctIndex;
            const wrong = checked && active && !correct;
            const state = correct ? 'correct' : wrong ? 'wrong' : active ? 'chosen' : undefined;
            return (
              <label key={option} data-answer={state} className="quiz-choice">
                <input type="radio" name={question.id} checked={active} disabled={checked}
                  onChange={() => setAnswers(prev => ({ ...prev, [question.id]: i }))}
                  className="absolute size-8 cursor-pointer opacity-0 disabled:cursor-default" />
                <span className="choice-letter">{String.fromCharCode(65 + i)}</span>
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {option}
                  {correct && <span className="sr-only"> · Pareizi</span>}
                  {wrong && <span className="sr-only"> · Nepareizi</span>}
                </span>
                {correct && <Check size={20} className="shrink-0 text-[var(--accent-secondary)]" />}
                {wrong && <X size={20} className="shrink-0 text-[var(--accent-error)]" />}
              </label>
            );
          })}
        </div>
      </fieldset>

      {checked && (
        <div role="status" className={`rounded-xl p-4 leading-relaxed ${
          correctAnswer ? 'bg-[var(--accent-secondary-soft)]' : 'bg-[var(--accent-error-soft)]'
        }`}>
          <strong className={`mb-1 block ${correctAnswer ? 'text-[var(--accent-secondary)]' : 'text-[var(--accent-error)]'}`}>
            {correctAnswer ? 'Pareizi!' : `Pareizā atbilde ir ${String.fromCharCode(65 + question.correctIndex)}.`}
          </strong>
          {question.explanation}
        </div>
      )}
      <div ref={checked ? actions : null} className="flex scroll-mb-4 flex-wrap items-center justify-between gap-2">
        {index > 0 && (
          <button type="button" className="quiz-secondary" onClick={() => navigate(index - 1)} aria-label="Iepriekšējais">
            <ArrowLeft size={17} /><span className="hidden sm:inline">Iepriekšējais</span>
          </button>
        )}
        {!checked ? (
          <button type="button" className="primary-link ml-auto" disabled={typeof chosen !== 'number'}
            onClick={() => setVerified(prev => ({ ...prev, [question.id]: true }))}>Pārbaudīt atbildi</button>
        ) : index < questions.length - 1 ? (
          <button type="button" className="primary-link ml-auto" onClick={() => navigate(index + 1)}>
            Nākamais <ArrowRight size={17} />
          </button>
        ) : (
          <button type="button" className="primary-link ml-auto" disabled={verifiedCount !== questions.length} onClick={finish}>
            Pabeigt pašpārbaudi
          </button>
        )}
      </div>
    </div>
  );
}
