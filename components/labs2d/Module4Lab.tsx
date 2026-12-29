'use client';

import React, { useMemo, useState } from 'react';

type DotKind = 'tp' | 'fn' | 'fp' | 'tn';

const PRESETS = [
  { label: 'Reta slimība (5%)', baseRate: 5, sensitivity: 95, falsePos: 8 },
  { label: 'Surogātpasts (30%)', baseRate: 30, sensitivity: 92, falsePos: 4 },
  { label: 'Bieža parādība (50%)', baseRate: 50, sensitivity: 90, falsePos: 10 },
];

export function Module4Lab() {
  const [baseRate, setBaseRate] = useState(5); // % out of 100
  const [sensitivity, setSensitivity] = useState(95); // % P(+ | A)
  const [falsePos, setFalsePos] = useState(8); // % P(+ | ~A)

  const stats = useMemo(() => {
    const pA = baseRate / 100;
    const pPosGivenA = sensitivity / 100;
    const pPosGivenNotA = falsePos / 100;

    const exactTP = pA * pPosGivenA;
    const exactFP = (1 - pA) * pPosGivenNotA;
    const posterior = exactTP + exactFP > 0 ? (exactTP / (exactTP + exactFP)) * 100 : 0;

    // Integer allocation across 100 dots
    const totalAffected = Math.round(baseRate);
    const totalHealthy = 100 - totalAffected;
    const tp = Math.round((totalAffected * sensitivity) / 100);
    const fn = totalAffected - tp;
    const fp = Math.round((totalHealthy * falsePos) / 100);
    const tn = totalHealthy - fp;

    const dots: DotKind[] = [
      ...Array<DotKind>(tp).fill('tp'),
      ...Array<DotKind>(fn).fill('fn'),
      ...Array<DotKind>(fp).fill('fp'),
      ...Array<DotKind>(tn).fill('tn'),
    ];

    return { posterior, tp, fn, fp, tn, dots };
  }, [baseRate, sensitivity, falsePos]);

  return (
    <div className="space-y-6">
      {/* Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Ātrie scenāriji (100 cilvēki vai 100 e-pasti):
        </p>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const isActive =
              baseRate === p.baseRate &&
              sensitivity === p.sensitivity &&
              falsePos === p.falsePos;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setBaseRate(p.baseRate);
                  setSensitivity(p.sensitivity);
                  setFalsePos(p.falsePos);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        {/* 100-dot grid */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          <div className="grid grid-cols-10 gap-2">
            {stats.dots.map((kind, i) => {
              const colorClass =
                kind === 'tp'
                  ? 'bg-[var(--accent-secondary)] ring-2 ring-[var(--accent-secondary)]/30'
                  : kind === 'fn'
                  ? 'bg-[var(--accent-primary)] opacity-60'
                  : kind === 'fp'
                  ? 'bg-[var(--accent-warm)] ring-2 ring-[var(--accent-warm)]/30'
                  : 'bg-[var(--border-hairline)]';
              const label =
                kind === 'tp'
                  ? 'Patiesi pozitīvs'
                  : kind === 'fn'
                  ? 'Palaists garām'
                  : kind === 'fp'
                  ? 'Viltus pozitīvs'
                  : 'Patiesi negatīvs';
              return (
                <div
                  key={i}
                  title={label}
                  className={`aspect-square rounded-full transition-colors duration-200 ${colorClass}`}
                />
              );
            })}
          </div>

          {/* Legend with explicit counts & labels */}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs sm:grid-cols-4 tabular-nums">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 shrink-0 rounded-full bg-[var(--accent-secondary)]" />
              <span className="text-[var(--text-muted)]">Patiesi + ({stats.tp})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 shrink-0 rounded-full bg-[var(--accent-warm)]" />
              <span className="text-[var(--text-muted)]">Viltus + ({stats.fp})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 shrink-0 rounded-full bg-[var(--accent-primary)] opacity-60" />
              <span className="text-[var(--text-muted)]">Palaisti ({stats.fn})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 shrink-0 rounded-full bg-[var(--border-hairline)]" />
              <span className="text-[var(--text-muted)]">Patiesi − ({stats.tn})</span>
            </div>
          </div>
        </div>

        {/* Sliders & Posterior Readout */}
        <div className="flex flex-col justify-between space-y-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          <div className="space-y-4">
            <label className="block">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-[var(--text-primary)]">Bāzes biežums P(A)</span>
                <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                  {baseRate}%
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={baseRate}
                onChange={(e) => setBaseRate(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-[var(--text-primary)]">Testa jutība P(+ | A)</span>
                <span className="font-mono text-[var(--accent-secondary)] tabular-nums">
                  {sensitivity}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                value={sensitivity}
                onChange={(e) => setSensitivity(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-[var(--text-primary)]">Viltus pozitīvie P(+ | ¬A)</span>
                <span className="font-mono text-[var(--accent-warm)] tabular-nums">
                  {falsePos}%
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={falsePos}
                onChange={(e) => setFalsePos(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
            </label>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
            <p className="text-xs text-[var(--text-muted)]">
              Aposteriorā varbūtība P(A | Pozitīvs tests):
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent-primary)] tabular-nums">
              {stats.posterior.toFixed(1)}%
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent-secondary)] transition-all duration-200"
                style={{ width: `${Math.min(100, stats.posterior)}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] leading-snug text-[var(--text-muted)]">
              Diagrammā skaits ir noapaļots līdz veseliem punktiem. No {stats.tp + stats.fp} pozitīvajiem rezultātiem {stats.tp} ir patiesi pozitīvi. Procenti aprēķināti bez šīs noapaļošanas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
