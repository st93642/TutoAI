'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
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
  const { saveMiniQuizScore, markModuleComplete } = useProgress();
  const questions = [...module.miniQuiz, ...getPracticeQuestions(module.id)];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [verified, setVerified] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const questionHeading = useRef<HTMLLegendElement>(null);
  const focusQuestion = useRef(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const question = questions[index];
  const visual = question.visual ?? originalVisuals[question.id];
  const chosen = answers[question.id];
  const checked = Boolean(verified[question.id]);
  const score = questions.filter(q => verified[q.id] && answers[q.id] === q.correctIndex).length;

  useEffect(() => {
    if (finished) {
      resultHeading.current?.focus();
    } else if (focusQuestion.current) {
      questionHeading.current?.focus();
      focusQuestion.current = false;
    }
  }, [index, finished]);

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

  const button = 'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-45';
  return <div className="space-y-4">
    {finished ? <div className="space-y-3">
      <div className="flex items-center gap-2 text-[var(--accent-secondary)]">
        <CheckCircle2 className="h-5 w-5" />
        <h3 ref={resultHeading} tabIndex={-1} className="font-display font-semibold text-[var(--text-primary)]">Pašpārbaude pabeigta</h3>
      </div>
      <p className="text-sm text-[var(--text-primary)]">Rezultāts {score} no {questions.length} · {Math.round(score / questions.length * 100)}%</p>
      <p className="text-sm text-[var(--text-muted)]">
        {score === questions.length ? 'Visas atbildes ir pareizas. Modulis atzīmēts kā apgūts.' : 'Pārskatiet skaidrojumus vai mēģiniet vēlreiz. Moduli var arī atzīmēt kā apgūtu manuāli.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${button} bg-[var(--accent-primary)] text-[var(--on-accent-primary)]`} onClick={reset}><RotateCcw className="h-4 w-4" /> Mēģināt vēlreiz</button>
        <button type="button" className={`${button} border border-[var(--border-hairline)]`} onClick={() => { navigate(0); setFinished(false); }}>Pārskatīt atbildes</button>
      </div>
    </div> : <>
      <div className="flex items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
        <span>Jautājums {index + 1} no {questions.length}</span>
        <span>Pārbaudīti {Object.keys(verified).length}/{questions.length}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]" aria-hidden="true">
        <div className="h-full rounded-full bg-[var(--accent-primary)]" style={{ width: `${Object.keys(verified).length / questions.length * 100}%` }} />
      </div>
      <fieldset className="space-y-3">
        <legend ref={questionHeading} tabIndex={-1} className="mb-3 font-display text-base font-semibold text-[var(--text-primary)]">{question.question}</legend>
        {visual && <QuizVisual id={visual} />}
        <div className="space-y-2">
          {question.options.map((option, i) => {
            const active = chosen === i;
            const correct = checked && i === question.correctIndex;
            const wrong = checked && active && !correct;
            return <label key={option} className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm text-[var(--text-primary)] ${
              correct ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]' :
              wrong ? 'border-[var(--accent-error)] bg-[var(--accent-error-soft)]' :
              active ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]' :
              'border-[var(--border-hairline)] bg-[var(--bg-page)]'
            }`}>
              <input type="radio" name={question.id} checked={active} disabled={checked}
                onChange={() => setAnswers(prev => ({ ...prev, [question.id]: i }))}
                className="mt-1 accent-[var(--accent-primary)]" />
              <span>{String.fromCharCode(65 + i)}. {option}{correct && ' · Pareizi'}{wrong && ' · Nepareizi'}</span>
            </label>;
          })}
        </div>
      </fieldset>
      {checked && <p role="status" className={`rounded-lg p-3 text-sm text-[var(--text-primary)] ${chosen === question.correctIndex ? 'bg-[var(--accent-secondary-soft)]' : 'bg-[var(--accent-error-soft)]'}`}>
        <strong>{chosen === question.correctIndex ? 'Pareizi! ' : 'Paskaidrojums: '}</strong>{question.explanation}
      </p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={`${button} border border-[var(--border-hairline)]`} disabled={index === 0} onClick={() => navigate(index - 1)}>
          <ArrowLeft className="h-4 w-4" /> Iepriekšējais
        </button>
        {!checked ? <button type="button" className={`${button} bg-[var(--accent-primary)] text-[var(--on-accent-primary)]`} disabled={typeof chosen !== 'number'}
          onClick={() => setVerified(prev => ({ ...prev, [question.id]: true }))}>Pārbaudīt atbildi</button> :
          index < questions.length - 1 ? <button type="button" className={`${button} bg-[var(--accent-primary)] text-[var(--on-accent-primary)]`} onClick={() => navigate(index + 1)}>
            Nākamais <ArrowRight className="h-4 w-4" />
          </button> : <button type="button" className={`${button} bg-[var(--accent-primary)] text-[var(--on-accent-primary)]`}
            disabled={questions.some(q => !verified[q.id])} onClick={finish}>Pabeigt pašpārbaudi</button>}
      </div>
    </>}
  </div>;
}
