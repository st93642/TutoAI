'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, HeartPulse, Car, Bot, ShieldCheck } from 'lucide-react';

const DOMAINS = [
  {
    id: 'medicine',
    title: 'Medicīna un diagnostika',
    icon: HeartPulse,
    pros: 'Ātrāka rentgena, MRI un analīžu skrīninga pārbaude, personalizēta ārstēšana.',
    risks: 'Kļūdaina diagnoze nepietiekami pārstāvētām pacientu grupām, datu noplūde.',
    ethics: 'Piemērota medicīnas speciālista pārraudzība un pacientu datu aizsardzība.',
  },
  {
    id: 'transport',
    title: 'Autonomais transports',
    icon: Car,
    pros: 'Mazāk cilvēciskās noguruma kļūdu, vienmērīgāka satiksmes plūsma.',
    risks: 'Neparastas laikapstākļu situācijas (sniegs, migla), juridiskā atbildība negadījumos.',
    ethics: 'Skaidri drošības testi, avārijas reģistratori un atbildības regulējums.',
  },
  {
    id: 'robotics',
    title: 'Robotika un ražošana',
    icon: Bot,
    pros: 'Bīstamu un monotonu darbu pārņemšana, augsta precizitāte noliktavās un rūpnīcās.',
    risks: 'Darba vietu pārmaiņas, nepieciešamība pēc pieaugušo pārkvalifikācijas.',
    ethics: 'Mūžizglītības programmas un droša sadarbība starp cilvēku un robotu (koboti).',
  },
  {
    id: 'privacy',
    title: 'Privātums un ES MI akts',
    icon: ShieldCheck,
    pros: 'Skaidrs riska līmeņu sadalījums pasargā pilsoņus no kaitīgiem pielietojumiem.',
    risks: 'Masveida biometriskā izsekošana un necaurskatāmi “melnās kastes” vērtējumi.',
    ethics: 'Pārbaudīt konkrētajam lietojumam piemērojamās pārredzamības, skaidrojuma un datu aizsardzības prasības.',
  },
];

export function Module9Lab() {
  // Historical representation bias in training data (50% = balanced, 85% = heavily skewed toward Group A)
  const [histBias, setHistBias] = useState(78);
  const [threshold, setThreshold] = useState(55);
  const [activeDomain, setActiveDomain] = useState(DOMAINS[0].id);

  const metrics = useMemo(() => {
    // Illustrative score distributions. Both groups have 60% qualified candidates.
    // A sigmoid models the fraction above the selected threshold in each population.
    const shift = (histBias - 50) / 35 * 12;
    const above = (mean: number) => 1 / (1 + Math.exp((threshold - mean) / 10));
    const group = (offset: number) => {
      const tpr = above(72 + offset);
      const fpr = above(35 + offset);
      return {
        approval: Math.round(100 * (0.6 * tpr + 0.4 * fpr)),
        fnr: Math.round(100 * (1 - tpr)),
      };
    };
    const a = group(shift);
    const b = group(-shift);
    const approvalA = a.approval;
    const approvalB = b.approval;
    const fnrA = a.fnr;
    const fnrB = b.fnr;
    const gap = Math.abs(approvalA - approvalB);

    return { approvalA, approvalB, fnrA, fnrB, gap };
  }, [histBias, threshold]);

  const currentDomain = DOMAINS.find((d) => d.id === activeDomain) ?? DOMAINS[0];

  return (
    <div className="space-y-8">
      {/* Part A: Bias & Fairness Simulator */}
      <div>
        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          A. Algoritmiskās neobjektivitātes (Bias) un taisnīguma simulators
        </h3>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Simulācijā abās grupās kvalificēti ir 60% kandidātu. Vēsturisko datu disbalansa slīdnis ilustratīvi maina modeļa vērtējumu sadalījumu.
        </p>

        <div className="mt-4 grid gap-6 lg:grid-cols-[290px_1fr]">
          {/* Sliders */}
          <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <label className="block">
              <div className="flex justify-between text-xs font-medium">
                <span>Grupas A īpatsvars vēstures datos</span>
                <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                  {histBias}% / {100 - histBias}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={85}
                value={histBias}
                onChange={(e) => setHistBias(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                50%/50% = sabalansēti dati · 85%/15% = spēcīgs vēsturisks pārsvarā vienas grupas pārsvars
              </p>
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-medium">
                <span>Lēmuma stingrības slieksnis</span>
                <span className="font-mono text-[var(--accent-secondary)] tabular-nums">
                  {threshold}%
                </span>
              </div>
              <input
                type="range"
                min={35}
                max={75}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
            </label>

            <div
              className={`flex items-start gap-2.5 rounded-lg p-3 text-xs ${
                metrics.gap > 12
                  ? 'bg-[var(--accent-error-soft)] text-[var(--text-primary)]'
                  : 'bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
              }`}
            >
              {metrics.gap > 12 ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-error)]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
              )}
              <span>
                {metrics.gap > 12
                  ? `Taisnīguma brīdinājums: ${metrics.gap} procentpunktu plaisa starp vienādi kvalificētām grupām!`
                  : `Apstiprinājumu atšķirība ir ${metrics.gap} procentpunkti. Vērtējiet arī kļūdu rādītājus.`}
              </span>
            </div>
          </div>

          {/* Group comparison bars */}
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { name: 'Grupa A', approval: metrics.approvalA, fnr: metrics.fnrA, col: 'var(--accent-primary)' },
              { name: 'Grupa B', approval: metrics.approvalB, fnr: metrics.fnrB, col: 'var(--accent-warm)' },
            ].map((grp) => (
              <div
                key={grp.name}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4"
              >
                <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {grp.name}
                </p>

                <div className="mt-4 space-y-3.5 tabular-nums">
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-muted)]">Apstiprināti</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {grp.approval}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{ width: `${grp.approval}%`, backgroundColor: grp.col }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-muted)]">Viltus noraidījumi (FNR)</span>
                      <span className="font-mono font-semibold text-[var(--accent-error)]">
                        {grp.fnr}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-error)] transition-all duration-200"
                        style={{ width: `${grp.fnr}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Part B: Real-World Domain Cards */}
      <div className="border-t border-[var(--border-hairline)] pt-6">
        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          B. MI pielietojumi sabiedrībā: ieguvumi, riski un ētikas principi
        </h3>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {DOMAINS.map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={activeDomain === d.id}
                onClick={() => setActiveDomain(d.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeDomain === d.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{d.title}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <p className="text-xs font-semibold text-[var(--accent-secondary)]">Ieguvumi</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
              {currentDomain.pros}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <p className="text-xs font-semibold text-[var(--accent-error)]">Riski</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
              {currentDomain.risks}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <p className="text-xs font-semibold text-[var(--accent-primary)]">Ētikas un drošības prakse</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
              {currentDomain.ethics}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
