'use client';

import React, { useMemo, useState } from 'react';
import { Fan, GitBranch } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { weightedEntropy } from '@/lib/decision-tree';

export function computeFuzzyFanSpeed(temp: number, humidity: number): {
  muCold: number;
  muWarm: number;
  muHot: number;
  fanSpeed: number;
} {
  // Trapezoid / triangle membership functions on 10..38 °C
  const muCold = temp <= 16 ? 1 : temp >= 23 ? 0 : (23 - temp) / 7;
  const muWarm =
    temp <= 18 || temp >= 31 ? 0 : temp <= 24.5 ? (temp - 18) / 6.5 : (31 - temp) / 6.5;
  const muHot = temp <= 26 ? 0 : temp >= 33 ? 1 : (temp - 26) / 7;

  // Humidity boost factor (20..95%)
  const humFactor = Math.max(0, Math.min(1, (humidity - 30) / 60));

  // Centroid-like weighted defuzzification
  const wLow = muCold * (1 - humFactor * 0.35);
  const wMed = Math.max(muWarm, muCold * humFactor * 0.5);
  const wHigh = Math.min(1, muHot + muWarm * humFactor * 0.45);

  const num = wLow * 18 + wMed * 54 + wHigh * 94;
  const den = Math.max(0.001, wLow + wMed + wHigh);
  const fanSpeed = Math.round(Math.min(100, Math.max(8, num / den)));

  return { muCold, muWarm, muHot, fanSpeed };
}

interface TreeStep {
  title: string;
  description: string;
  groups: { label: string; yes: number; no: number; pure?: boolean }[];
}

const TREE_STEPS: TreeStep[] = [
  {
    title: '0. Sakne: Visi 8 brīvdienu dati',
    description: 'Sākumā mums ir 4 dienas “Spēlēt ārā” (Jā) un 4 dienas “Palikt mājās” (Nē) — maksimāla neskaidrība.',
    groups: [{ label: 'Visi 8 paraugi', yes: 4, no: 4 }],
  },
  {
    title: '1. Šķelšana pēc “Laikapstākļi” (lielākais ieguvums)',
    description: '“Saulains” jau ir pilnīgi tīra lapa (3 Jā, 0 Nē)! “Lietains” joprojām ir sajaukts, tādēļ šķelsim to tālāk.',
    groups: [
      { label: 'Saulains → JĀ', yes: 3, no: 0, pure: true },
      { label: 'Apmācies → NĒ', yes: 0, no: 2, pure: true },
      { label: 'Lietains (jāšķeļ)', yes: 1, no: 2 },
    ],
  },
  {
    title: '2. Šķelšana “Lietains” pēc “Vējš” → Tīras lapas!',
    description: 'Visas lapas sasniedz entropiju 0.00 — lēmumu koks ir pilnībā gatavs bez kļūdām.',
    groups: [
      { label: 'Saulains → JĀ', yes: 3, no: 0, pure: true },
      { label: 'Apmācies → NĒ', yes: 0, no: 2, pure: true },
      { label: 'Lietains + Bezvēja → JĀ', yes: 1, no: 0, pure: true },
      { label: 'Lietains + Stiprs vējš → NĒ', yes: 0, no: 2, pure: true },
    ],
  },
];

interface Module5LabProps {
  temp: number;
  humidity: number;
  onTempChange: (v: number) => void;
  onHumidityChange: (v: number) => void;
}

export function Module5Lab({
  temp,
  humidity,
  onTempChange,
  onHumidityChange,
}: Module5LabProps) {
  const { reducedMotion } = useTheme();
  const [treeStep, setTreeStep] = useState(0);
  const fuzzy = useMemo(() => computeFuzzyFanSpeed(temp, humidity), [temp, humidity]);

  // Map temperature [10..38] to SVG x [20..360]
  const mapX = (t: number) => 20 + ((t - 10) / 28) * 340;
  const cursorX = mapX(temp);
  const currentStep = TREE_STEPS[treeStep];
  const entropy = weightedEntropy(currentStep.groups);
  const gain = treeStep > 0 ? weightedEntropy(TREE_STEPS[treeStep - 1].groups) - entropy : null;

  return (
    <div className="space-y-8">
      {/* Part A: Fuzzy Thermostat */}
      <div>
        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          A. Neskaidrais termostats un piederības funkcijas μ(T)
        </h3>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Bīdiet temperatūras un mitruma slīdņus — tie vienlaikus vada gan 2D grafiku, gan 3D vadības virsmu zemāk.
        </p>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_240px]">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <svg viewBox="0 0 380 155" className="w-full" role="img" aria-label="Piederības funkciju līknes">
              {/* Grid lines */}
              <line x1="20" y1="20" x2="360" y2="20" stroke="var(--border-hairline)" strokeDasharray="3 3" />
              <line x1="20" y1="75" x2="360" y2="75" stroke="var(--border-hairline)" strokeDasharray="3 3" />
              <line x1="20" y1="130" x2="360" y2="130" stroke="var(--border-hairline)" />

              {/* Cold trapezoid: 10..16=1, 23=0 */}
              <polygon
                points={`${mapX(10)},130 ${mapX(10)},20 ${mapX(16)},20 ${mapX(23)},130`}
                fill="var(--accent-primary)"
                fillOpacity="0.16"
                stroke="var(--accent-primary)"
                strokeWidth="2"
              />
              {/* Warm triangle: 18=0, 24.5=1, 31=0 */}
              <polygon
                points={`${mapX(18)},130 ${mapX(24.5)},20 ${mapX(31)},130`}
                fill="var(--accent-secondary)"
                fillOpacity="0.16"
                stroke="var(--accent-secondary)"
                strokeWidth="2"
              />
              {/* Hot trapezoid: 26=0, 33..38=1 */}
              <polygon
                points={`${mapX(26)},130 ${mapX(33)},20 ${mapX(38)},20 ${mapX(38)},130`}
                fill="var(--accent-warm)"
                fillOpacity="0.16"
                stroke="var(--accent-warm)"
                strokeWidth="2"
              />

              {/* Labels */}
              <text x={mapX(13)} y="15" fontSize="10" fill="var(--accent-primary)" textAnchor="middle" fontWeight="600">
                Vēss
              </text>
              <text x={mapX(24.5)} y="15" fontSize="10" fill="var(--accent-secondary)" textAnchor="middle" fontWeight="600">
                Silts
              </text>
              <text x={mapX(35)} y="15" fontSize="10" fill="var(--accent-warm)" textAnchor="middle" fontWeight="600">
                Karsts
              </text>

              {/* Axis ticks */}
              {[10, 17, 24, 31, 38].map((t) => (
                <text key={t} x={mapX(t)} y="146" fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                  {t}°C
                </text>
              ))}

              {/* Active vertical cursor */}
              <line
                x1={cursorX}
                y1="18"
                x2={cursorX}
                y2="132"
                stroke="var(--text-primary)"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
              <circle cx={cursorX} cy={130 - fuzzy.muCold * 110} r="4.5" fill="var(--accent-primary)" />
              <circle cx={cursorX} cy={130 - fuzzy.muWarm * 110} r="4.5" fill="var(--accent-secondary)" />
              <circle cx={cursorX} cy={130 - fuzzy.muHot * 110} r="4.5" fill="var(--accent-warm)" />
            </svg>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[var(--border-hairline)] pt-3 text-center font-mono text-xs tabular-nums">
              <div>
                <span className="block text-[11px] text-[var(--text-muted)]">μ(Vēss)</span>
                <span className="font-semibold text-[var(--accent-primary)]">
                  {fuzzy.muCold.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[var(--text-muted)]">μ(Silts)</span>
                <span className="font-semibold text-[var(--accent-secondary)]">
                  {fuzzy.muWarm.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[var(--text-muted)]">μ(Karsts)</span>
                <span className="font-semibold text-[var(--accent-warm)]">
                  {fuzzy.muHot.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Sliders + Fan Gauge */}
          <div className="flex flex-col justify-between space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <div className="space-y-3.5">
              <label className="block">
                <div className="flex justify-between text-xs font-medium">
                  <span>Temperatūra</span>
                  <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                    {temp}°C
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={38}
                  step={0.5}
                  value={temp}
                  onChange={(e) => onTempChange(Number(e.target.value))}
                  className="mt-1.5 w-full"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs font-medium">
                  <span>Mitrums</span>
                  <span className="font-mono text-[var(--accent-secondary)] tabular-nums">
                    {humidity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={95}
                  step={1}
                  value={humidity}
                  onChange={(e) => onHumidityChange(Number(e.target.value))}
                  className="mt-1.5 w-full"
                />
              </label>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                style={
                  reducedMotion
                    ? undefined
                    : {
                        animation: `spin ${Math.max(0.35, 3.2 - (fuzzy.fanSpeed / 100) * 2.8)}s linear infinite`,
                      }
                }
              >
                <Fan className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Ventilatora jauda</p>
                <p className="font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                  {fuzzy.fanSpeed}%
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part B: Decision Tree Builder (ID3 / C4.5) */}
      <div className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              B. Lēmumu koka (ID3 / C4.5) šķelšana pēc entropijas
            </h3>
          </div>
          <div className="flex gap-1.5">
            {TREE_STEPS.map((st, idx) => (
              <button
                key={st.title}
                type="button"
                aria-pressed={idx === treeStep}
                onClick={() => setTreeStep(idx)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  idx === treeStep
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                }`}
              >
                {idx}. solis
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {currentStep.title}
            </p>
            <div className="flex flex-wrap gap-4 font-mono text-xs tabular-nums">
              <span className="text-[var(--text-muted)]">
                Svērtā entropija H: <strong className="text-[var(--text-primary)]">{entropy.toFixed(2)}</strong>
              </span>
              <span className="text-[var(--accent-secondary)]">
                Ieguvums: <strong>{gain === null ? '—' : `+${gain.toFixed(2)}`}</strong>
              </span>
            </div>
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">{currentStep.description}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {currentStep.groups.map((g) => (
              <div
                key={g.label}
                className={`rounded-lg border p-3 ${
                  g.pure
                    ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                }`}
              >
                <p className="text-xs font-semibold text-[var(--text-primary)]">{g.label}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Array.from({ length: g.yes }).map((_, i) => (
                    <span
                      key={`y-${i}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-secondary)] font-mono text-[10px] font-bold text-[var(--on-accent-primary)]"
                    >
                      J
                    </span>
                  ))}
                  {Array.from({ length: g.no }).map((_, i) => (
                    <span
                      key={`n-${i}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-warm)] font-mono text-[10px] font-bold text-[var(--on-accent-primary)]"
                    >
                      N
                    </span>
                  ))}
                </div>
                <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  {g.yes} Jā · {g.no} Nē {g.pure ? '· Tīra lapa' : '· Sajaukts'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
