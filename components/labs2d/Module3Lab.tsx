'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';

interface FactDef {
  id: string;
  label: string;
}

const INPUT_FACTS: FactDef[] = [
  { id: 'spalvas', label: 'Ir spalvas' },
  { id: 'olas', label: 'Dēj olas' },
  { id: 'lido', label: 'Prot lidot' },
  { id: 'peld', label: 'Labi peld' },
  { id: 'kazoks', label: 'Ir kažoks / vilna' },
  { id: 'zida', label: 'Baro mazuļus ar pienu' },
];

interface RuleDef {
  id: string;
  conditions: string[];
  conditionText: string;
  conclusionId: string;
  conclusionText: string;
}

const RULES: RuleDef[] = [
  {
    id: 'R1',
    conditions: ['spalvas', 'olas'],
    conditionText: 'Ir spalvas UN Dēj olas',
    conclusionId: 'putns',
    conclusionText: 'Dzīvnieks ir PUTNS',
  },
  {
    id: 'R2',
    conditions: ['putns', 'lido'],
    conditionText: 'Ir PUTNS UN Prot lidot',
    conclusionId: 'erglis',
    conclusionText: 'Lidojošs putns (piem., Ērglis)',
  },
  {
    id: 'R3',
    conditions: ['putns', 'peld'],
    conditionText: 'Ir PUTNS UN Labi peld',
    conclusionId: 'pingvins',
    conclusionText: 'Ūdensputns / Pingvīns (ja nelido)',
  },
  {
    id: 'R4',
    conditions: ['kazoks', 'zida'],
    conditionText: 'Ir kažoks UN Baro ar pienu',
    conclusionId: 'ziditajs',
    conclusionText: 'Dzīvnieks ir ZĪDĪTĀJS',
  },
  {
    id: 'R5',
    conditions: ['ziditajs', 'peld'],
    conditionText: 'Ir ZĪDĪTĀJS UN Labi peld',
    conclusionId: 'udens_ziditajs',
    conclusionText: 'Ūdens zīdītājs (piem., Ronis / Bebrs)',
  },
];

const FRAMES = [
  {
    name: 'Putns (Virsklase)',
    parent: 'Dzīvnieks',
    slots: [
      { key: 'Segums', value: 'Spalvas', inherited: false },
      { key: 'Kājas', value: '2', inherited: false },
      { key: 'Lido', value: 'Jā (noklusējums)', inherited: false },
      { key: 'Elpo', value: 'Skābekli', inherited: true },
    ],
  },
  {
    name: 'Pingvīns (Izņēmums)',
    parent: 'Putns',
    slots: [
      { key: 'Segums', value: 'Spalvas', inherited: true },
      { key: 'Kājas', value: '2', inherited: true },
      { key: 'Lido', value: 'Nē (pārrakstīts!)', inherited: false, overridden: true },
      { key: 'Peldēšana', value: 'Teicama', inherited: false },
    ],
  },
  {
    name: 'Ērglis',
    parent: 'Putns',
    slots: [
      { key: 'Segums', value: 'Spalvas', inherited: true },
      { key: 'Lido', value: 'Jā (augstu planē)', inherited: true },
      { key: 'Redze', value: 'Ļoti asa', inherited: false },
      { key: 'Barība', value: 'Plēsējs', inherited: false },
    ],
  },
];

const LOGIC_EXAMPLES = [
  {
    lv: 'Visiem putniem ir spalvas.',
    formula: '∀x ( Putns(x) → IrSpalvas(x) )',
    note: 'Universālais kvantors ∀ attiecas uz ikvienu objektu x.',
  },
  {
    lv: 'Eksistē vismaz viens putns, kurš nelido.',
    formula: '∃x ( Putns(x) ∧ ¬Lido(x) )',
    note: 'Eksistenciālais kvantors ∃ apliecina izņēmuma (piem., pingvīna) esamību.',
  },
  {
    lv: 'Ja dzīvnieks ir zīdītājs un dzīvo ūdenī, tas prot peldēt.',
    formula: '∀x ( (Zīdītājs(x) ∧ Ūdenī(x)) → Peld(x) )',
    note: 'Konjunkcija ∧ (“UN”) savieno divus obligātus nosacījumus.',
  },
];

export function Module3Lab() {
  const [activeFacts, setActiveFacts] = useState<Set<string>>(
    () => new Set(['spalvas', 'olas', 'peld'])
  );
  const [frameIdx, setFrameIdx] = useState(1);
  const [logicIdx, setLogicIdx] = useState(0);

  const toggleFact = (id: string) => {
    setActiveFacts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Forward-chaining inference engine
  const { firedRules, derivedFacts } = useMemo(() => {
    const known = new Set(activeFacts);
    const fired: string[] = [];
    let changed = true;
    while (changed) {
      changed = false;
      for (const r of RULES) {
        if (
          !fired.includes(r.id) &&
          r.conditions.every((c) => known.has(c))
        ) {
          fired.push(r.id);
          known.add(r.conclusionId);
          changed = true;
        }
      }
    }
    return { firedRules: fired, derivedFacts: known };
  }, [activeFacts]);

  const activeFrame = FRAMES[frameIdx];

  return (
    <div className="space-y-8">
      {/* Part A: Forward-Chaining Production Rules */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              A. Produkcijas likumu (JA → TAD) secinājumu ķēde
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Ieslēdziet novērotos faktus kreisajā pusē un vērojiet, kuri likumi iedarbojas labajā pusē.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveFacts(new Set())}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Notīrīt faktus</span>
          </button>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[260px_1fr]">
          {/* Fact toggles */}
          <div className="space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
            <p className="text-xs font-semibold text-[var(--text-muted)]">Novērotie fakti:</p>
            {INPUT_FACTS.map((f) => {
              const on = activeFacts.has(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleFact(f.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    on
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="font-mono text-[11px]">{on ? 'JĀ' : 'NĒ'}</span>
                </button>
              );
            })}
          </div>

          {/* Rules chain */}
          <div className="space-y-2.5">
            {RULES.map((rule) => {
              const fired = firedRules.includes(rule.id);
              return (
                <div
                  key={rule.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs transition-colors ${
                    fired
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]'
                      : 'border-dashed border-[var(--border-hairline)] bg-[var(--bg-page)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-[var(--text-muted)]">
                      {rule.id}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      JA {rule.conditionText}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                    <span
                      className={`font-semibold ${
                        fired ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      TAD {rule.conclusionText}
                    </span>
                  </div>
                  {fired && (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent-secondary)]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Secināts</span>
                    </span>
                  )}
                </div>
              );
            })}

            <p className="pt-1 font-mono text-xs text-[var(--text-muted)] tabular-nums">
              Kopā zināmi fakti atmiņā: {derivedFacts.size} (sākotnējie: {activeFacts.size}, secinātie:{' '}
              {firedRules.length})
            </p>
          </div>
        </div>
      </div>

      {/* Part B: Frame Card Inspector + Predicate Logic Translator */}
      <div className="grid gap-6 border-t border-[var(--border-hairline)] pt-6 md:grid-cols-2">
        {/* Frame Card */}
        <div className="space-y-3">
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            B. Freimu (struktūrkartīšu) mantošana
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {FRAMES.map((fr, idx) => (
              <button
                key={fr.name}
                type="button"
                aria-pressed={idx === frameIdx}
                onClick={() => setFrameIdx(idx)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  idx === frameIdx
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                }`}
              >
                {fr.name}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
              <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {activeFrame.name}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                ir-veids → {activeFrame.parent}
              </span>
            </div>
            <dl className="mt-3 space-y-2 text-xs">
              {activeFrame.slots.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">{s.key}:</dt>
                  <dd className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                    <span className={s.overridden ? 'text-[var(--accent-warm)] font-semibold' : ''}>
                      {s.value}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {s.inherited ? '(mantots)' : s.overridden ? '(izņēmums)' : '(tiešs)'}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Predicate Logic Translator */}
        <div className="space-y-3">
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            C. Predikātu loģikas tulkotājs
          </h3>
          <div className="space-y-2">
            {LOGIC_EXAMPLES.map((ex, idx) => (
              <button
                key={ex.lv}
                type="button"
                aria-pressed={idx === logicIdx}
                onClick={() => setLogicIdx(idx)}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  idx === logicIdx
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <p className="text-xs font-medium text-[var(--text-primary)]">“{ex.lv}”</p>
                <p className="mt-1.5 font-mono text-xs font-semibold text-[var(--accent-primary)]">
                  {ex.formula}
                </p>
                {idx === logicIdx && (
                  <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">{ex.note}</p>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
