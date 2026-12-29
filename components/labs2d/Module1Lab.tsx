'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useTheme } from '@/context/ThemeContext';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

interface Milestone {
  year: string;
  title: string;
  era: string;
  summary: string;
  impact: string;
}

const TIMELINE: Milestone[] = [
  {
    year: '1950',
    title: 'Alans Tjūrings un “Imitācijas spēle”',
    era: 'Teorētiskie pamati',
    summary:
      'Alans Tjūrings publicē rakstu “Skaitļošanas mašīnas un intelekts”, piedāvājot slaveno Tjūringa testu.',
    impact: 'Ierosināts uzvedības pārbaudes veids, kurā vērtētājs mēģina atšķirt mašīnu no cilvēka.',
  },
  {
    year: '1956',
    title: 'Dartmutas konference — termins “MI”',
    era: 'Nozares dzimšana',
    summary:
      'Dartmutas vasaras pētniecības projektā pulcējas MI pētnieki. Termins “Artificial Intelligence” parādījās jau 1955. gada projekta priekšlikumā.',
    impact: 'Mākslīgais intelekts kļūst par patstāvīgu zinātnes nozari.',
  },
  {
    year: '1997',
    title: 'Deep Blue uzvar šaha čempionu',
    era: 'Meklēšanas jauda',
    summary:
      'IBM superdators Deep Blue uzvar pasaules čempionu Gariju Kasparovu, novērtējot 200 miljonus pozīciju sekundē.',
    impact: 'Pierāda, ka šaurais MI ar meklēšanas algoritmiem var pārspēt cilvēku sarežģītā stratēģijas spēlē.',
  },
  {
    year: '2012',
    title: 'AlexNet un dziļās mācīšanās izrāviens',
    era: 'Neironu tīkli + GPU',
    summary:
      'Konvolucionālais neironu tīkls krasi samazina kļūdu skaitu ImageNet attēlu atpazīšanas konkursā.',
    impact: 'Sākas mūsdienu dziļās mācīšanās ēra datorredzē un runas atpazīšanā.',
  },
  {
    year: '2017',
    title: 'Transformer arhitektūra (“Attention Is All You Need”)',
    era: 'Valodas revolūcija',
    summary:
      'Pašuzmanība ļauj katrai pozīcijai izmantot citu pozīciju informāciju. Apmācībā daudzas pozīcijas var apstrādāt paralēli.',
    impact: 'Transformer arhitektūra kļūst par pamatu daudziem lielajiem valodas modeļiem (LLM).',
  },
  {
    year: '2022–2026',
    title: 'Ģeneratīvais un multimodālais MI',
    era: 'Ikdienas palīgi',
    summary:
      'Sistēmas spēj strādāt ar tekstu, attēliem, kodu un audio vienlaikus, kļūstot pieejamas miljoniem lietotāju.',
    impact: 'MI kļūst par ikdienas produktivitātes, mācību un analīzes rīku — joprojām esot Vājā MI ietvaros.',
  },
];

interface SortItem {
  id: string;
  name: string;
  hint: string;
  category: 'weak' | 'strong';
  reason: string;
}

const SORT_ITEMS: SortItem[] = [
  {
    id: 'spotify',
    name: 'Spotify mūzikas ieteikumi',
    hint: 'Iesaka nākamo dziesmu pēc klausīšanās vēstures',
    category: 'weak',
    reason: 'Specializēts ieteikumu modelis — lielisks vienā jomā, bet nespēj, piemēram, vadīt auto.',
  },
  {
    id: 'spam',
    name: 'E-pasta surogātpasta filtrs',
    hint: 'Šķiro ienākošās vēstules pēc rakstiem',
    category: 'weak',
    reason: 'Klasisks Vājā MI klasifikators ar vienu konkrētu mērķi.',
  },
  {
    id: 'chess',
    name: 'Šaha dzinējs (Stockfish / AlphaZero)',
    hint: 'Pārspēj pasaules čempionus šahā',
    category: 'weak',
    reason: 'Lai gan ģeniāls šahā, tas nesaprot jokus un neprot izcept pankūkas — tas ir šaurais MI.',
  },
  {
    id: 'car',
    name: 'Pašbraucošas automašīnas asistents',
    hint: 'Atpazīst ceļa zīmes un gājējus',
    category: 'weak',
    reason: 'Sarežģīta vairāku sensoru sistēma, tomēr joprojām ierobežota tikai braukšanas jomā.',
  },
  {
    id: 'android',
    name: 'Zinātniskās fantastikas androīds ar brīvu gribu',
    hint: 'Pats izvirza dzīves mērķus un apgūst jebkuru profesiju',
    category: 'strong',
    reason: 'Izdomāts vispārīgā MI piemērs ar spēju elastīgi apgūt dažādus uzdevumus.',
  },
  {
    id: 'doctor-agi',
    name: 'Universāls domātājs jebkurai zinātnei un mākslai',
    hint: 'Brīvi pāriet no ķirurģijas uz dzeju ar patstāvīgu izpratni',
    category: 'strong',
    reason: 'Šī izdomātā sistēma ilustrē vispārīgā MI ieceri.',
  },
];

export function Module1Lab() {
  const { reducedMotion } = useTheme();
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'weak' | 'strong'>>({});

  const milestone = TIMELINE[activeIdx];
  const answeredCount = Object.keys(answers).length;
  const correctCount = SORT_ITEMS.filter((item) => answers[item.id] === item.category).length;

  return (
    <div className="space-y-8">
      {/* Part 1: Interactive AI History Timeline */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            A. MI attīstības laika skala (1950–2026)
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {activeIdx + 1} / {TIMELINE.length}
          </span>
        </div>

        {/* Horizontal milestone selector */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {TIMELINE.map((m, idx) => (
            <button
              key={m.year}
              type="button"
              aria-pressed={idx === activeIdx}
              onClick={() => setActiveIdx(idx)}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                idx === activeIdx
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              {m.year}
            </button>
          ))}
        </div>

        <motion.div
          key={milestone.year}
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-5"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-mono font-semibold text-[var(--accent-primary)]">
              {milestone.year}
            </span>
            <span aria-hidden="true">·</span>
            <span>{milestone.era}</span>
          </div>
          <h4 className="mt-1.5 font-display text-base font-semibold text-[var(--text-primary)]">
            {milestone.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
            {milestone.summary}
          </p>
          <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
            <strong className="font-semibold text-[var(--accent-secondary)]">Nozīme: </strong>
            {milestone.impact}
          </p>
        </motion.div>
      </div>

      {/* Part 2: Weak vs Strong AI Sorting Game */}
      <div className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              B. Šķirošanas spēle: šaurais vai vispārīgais MI?
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Izvēlieties katrai sistēmai pareizo kategoriju, lai saņemtu skaidrojumu.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              Pareizi: {correctCount}/{SORT_ITEMS.length}
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Sākt no jauna</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {SORT_ITEMS.map((item) => {
            const picked = answers[item.id];
            const isCorrect = picked === item.category;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4"
              >
                <div>
                  <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{item.hint}</p>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    aria-pressed={picked === 'weak'}
                    onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: 'weak' }))}
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      picked === 'weak'
                        ? isCorrect
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                          : 'border-[var(--accent-error)] bg-[var(--accent-error-soft)] text-[var(--accent-error)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    Vājais (šaurais) MI
                  </button>
                  <button
                    type="button"
                    aria-pressed={picked === 'strong'}
                    onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: 'strong' }))}
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      picked === 'strong'
                        ? isCorrect
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                          : 'border-[var(--accent-error)] bg-[var(--accent-error-soft)] text-[var(--accent-error)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    Vispārīgais MI (AGI)
                  </button>
                </div>

                {picked && (
                  <div
                    className={`mt-3 flex items-start gap-2 rounded-lg p-2.5 text-xs leading-snug ${
                      isCorrect
                        ? 'bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                        : 'bg-[var(--accent-error-soft)] text-[var(--text-primary)]'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-error)]" aria-hidden="true" />
                    )}
                    <span>{item.reason}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
