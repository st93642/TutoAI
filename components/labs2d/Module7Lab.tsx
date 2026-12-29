'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, RotateCcw, StepForward } from 'lucide-react';

function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-x));
}

const DEFAULT_PIXELS = [
  [0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0],
];

const KERNELS = {
  vertical: {
    name: 'Vertikālo malu filtrs',
    k: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
  },
  horizontal: {
    name: 'Horizontālo malu filtrs',
    k: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
  },
};

const LSTM_SEQUENCE = [
  { word: 'Anna', forget: 0.1, input: 0.92, memory: 'Subjekts: Anna (siev.)' },
  { word: 'vakar', forget: 0.15, input: 0.35, memory: 'Subjekts: Anna · Laiks: pagātne' },
  { word: 'nopirka', forget: 0.1, input: 0.78, memory: 'Anna nopirka [objekts?]' },
  { word: 'jaunu', forget: 0.05, input: 0.4, memory: 'Anna nopirka jaunu [objekts?]' },
  { word: 'grāmatu.', forget: 0.05, input: 0.95, memory: 'Pilna doma: Anna nopirka jaunu grāmatu' },
];

export function Module7Lab() {
  const [subTab, setSubTab] = useState<'mlp' | 'cnn' | 'lstm'>('mlp');

  // MLP state
  const [x1, setX1] = useState(0.8);
  const [x2, setX2] = useState(0.3);
  const [w1, setW1] = useState(0.6);
  const [w2, setW2] = useState(-0.4);
  const [w3, setW3] = useState(0.8);
  const [w4, setW4] = useState(0.5);
  const [wOut1, setWOut1] = useState(0.7);
  const [wOut2, setWOut2] = useState(0.4);
  const [backpropFlash, setBackpropFlash] = useState(false);
  const [trainSteps, setTrainSteps] = useState(0);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const target = 0.9;
  const h1 = sigmoid(x1 * w1 + x2 * w2);
  const h2 = sigmoid(x1 * w3 + x2 * w4);
  const out = sigmoid(h1 * wOut1 + h2 * wOut2);
  const err = target - out;

  const runBackpropStep = () => {
    const lr = 0.85;
    const dOut = err * out * (1 - out);
    const nextWOut1 = wOut1 + lr * dOut * h1;
    const nextWOut2 = wOut2 + lr * dOut * h2;
    const dH1 = dOut * wOut1 * h1 * (1 - h1);
    const dH2 = dOut * wOut2 * h2 * (1 - h2);

    setWOut1(nextWOut1);
    setWOut2(nextWOut2);
    setW1(w1 + lr * dH1 * x1);
    setW2(w2 + lr * dH1 * x2);
    setW3(w3 + lr * dH2 * x1);
    setW4(w4 + lr * dH2 * x2);
    setTrainSteps((s) => s + 1);
    setBackpropFlash(true);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setBackpropFlash(false);
      flashTimerRef.current = null;
    }, 650);
  };

  // CNN state
  const [pixels, setPixels] = useState<number[][]>(() => DEFAULT_PIXELS.map((r) => [...r]));
  const [kernelType, setKernelType] = useState<'vertical' | 'horizontal'>('vertical');
  const [slideIdx, setSlideIdx] = useState(0);

  const slideR = Math.floor(slideIdx / 3);
  const slideC = slideIdx % 3;
  const kernel = KERNELS[kernelType].k;

  const featureMap = useMemo(() => {
    const map: number[][] = [];
    for (let r = 0; r < 3; r++) {
      const row: number[] = [];
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += pixels[r + kr][c + kc] * kernel[kr][kc];
          }
        }
        row.push(sum);
      }
      map.push(row);
    }
    return map;
  }, [pixels, kernel]);

  // LSTM state
  const [lstmStep, setLstmStep] = useState(2);

  return (
    <div className="space-y-6">
      {/* Sub-lab selector */}
      <div className="inline-flex flex-wrap gap-1 rounded-lg bg-[var(--bg-subtle)] p-1">
        {(
          [
            { id: 'mlp', label: 'A. MLP & Backpropagation' },
            { id: 'cnn', label: 'B. CNN 3×3 filtrs' },
            { id: 'lstm', label: 'C. LSTM atmiņas vārti' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={subTab === t.id}
            onClick={() => setSubTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              subTab === t.id
                ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SUB-LAB A: MLP & Backpropagation */}
      {subTab === 'mlp' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_255px]">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <svg viewBox="0 0 420 220" className="w-full" role="img" aria-label="Neironu tīkla diagramma">
              {/* Edges Input -> Hidden */}
              {[
                { x1: 70, y1: 65, x2: 210, y2: 65, w: w1 },
                { x1: 70, y1: 155, x2: 210, y2: 65, w: w2 },
                { x1: 70, y1: 65, x2: 210, y2: 155, w: w3 },
                { x1: 70, y1: 155, x2: 210, y2: 155, w: w4 },
                { x1: 210, y1: 65, x2: 350, y2: 110, w: wOut1 },
                { x1: 210, y1: 155, x2: 350, y2: 110, w: wOut2 },
              ].map((edge, idx) => (
                <line
                  key={idx}
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke={
                    backpropFlash
                      ? 'var(--accent-warm)'
                      : edge.w >= 0
                      ? 'var(--accent-primary)'
                      : 'var(--accent-error)'
                  }
                  strokeWidth={Math.max(1.2, Math.min(5.5, Math.abs(edge.w) * 3.2))}
                  strokeDasharray={backpropFlash ? '5 3' : undefined}
                  opacity="0.82"
                />
              ))}

              {/* Input nodes */}
              {[
                { y: 65, lbl: 'x₁', val: x1 },
                { y: 155, lbl: 'x₂', val: x2 },
              ].map((n) => (
                <g key={n.lbl}>
                  <circle cx="70" cy={n.y} r="24" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2.2" />
                  <text x="70" y={n.y - 3} textAnchor="middle" fontSize="11" fill="var(--text-muted)">
                    {n.lbl}
                  </text>
                  <text x="70" y={n.y + 11} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                    {n.val.toFixed(1)}
                  </text>
                </g>
              ))}

              {/* Hidden nodes */}
              {[
                { y: 65, lbl: 'h₁', val: h1 },
                { y: 155, lbl: 'h₂', val: h2 },
              ].map((n) => (
                <g key={n.lbl}>
                  <circle cx="210" cy={n.y} r="25" fill="var(--accent-secondary-soft)" stroke="var(--accent-secondary)" strokeWidth="2.2" />
                  <text x="210" y={n.y - 3} textAnchor="middle" fontSize="11" fill="var(--text-muted)">
                    {n.lbl}
                  </text>
                  <text x="210" y={n.y + 11} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                    {n.val.toFixed(2)}
                  </text>
                </g>
              ))}

              {/* Output node */}
              <g>
                <circle
                  cx="350"
                  cy="110"
                  r="28"
                  fill={backpropFlash ? 'var(--accent-warm-soft)' : 'var(--accent-primary-soft)'}
                  stroke={backpropFlash ? 'var(--accent-warm)' : 'var(--accent-primary)'}
                  strokeWidth="2.5"
                />
                <text x="350" y="106" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
                  Izeja ŷ
                </text>
                <text x="350" y="121" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
                  {out.toFixed(2)}
                </text>
              </g>

              {/* Layer headers */}
              <text x="70" y="20" textAnchor="middle" fontSize="10" fill="var(--text-muted)">Ieejas slānis</text>
              <text x="210" y="20" textAnchor="middle" fontSize="10" fill="var(--text-muted)">Slēptais slānis</text>
              <text x="350" y="20" textAnchor="middle" fontSize="10" fill="var(--text-muted)">Mērķis: {target.toFixed(2)}</text>
            </svg>

            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Līnijas biezums atspoguļo svara stiprumu. Spiediet <strong>Atpakaļizplatīšanās soli</strong>, lai redzētu, kā kļūdas vilnis (dzintara krāsā) no labās puses pielāgo svarus.
            </p>
          </div>

          <div className="flex flex-col justify-between space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
            <div className="space-y-3">
              <label className="block text-xs">
                <div className="flex justify-between">
                  <span>Ieeja x₁</span>
                  <span className="font-mono tabular-nums">{x1.toFixed(1)}</span>
                </div>
                <input type="range" min={0} max={1} step={0.1} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="mt-1 w-full" />
              </label>
              <label className="block text-xs">
                <div className="flex justify-between">
                  <span>Ieeja x₂</span>
                  <span className="font-mono tabular-nums">{x2.toFixed(1)}</span>
                </div>
                <input type="range" min={0} max={1} step={0.1} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="mt-1 w-full" />
              </label>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Kļūda (mērķis − ŷ):</span>
                  <span className="font-semibold text-[var(--accent-warm)]">{err.toFixed(3)}</span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span className="text-[var(--text-muted)]">Apmācības soļi:</span>
                  <span className="font-semibold">{trainSteps}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={runBackpropStep}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-2 text-xs font-medium text-[var(--on-accent-primary)] hover:opacity-90"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Atpakaļizplatīšanās (1 solis)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setW1(0.6); setW2(-0.4); setW3(0.8); setW4(0.5); setWOut1(0.7); setWOut2(0.4); setTrainSteps(0); setBackpropFlash(false);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Atiestatīt svarus</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-LAB B: CNN 5x5 Sliding 3x3 Filter */}
      {subTab === 'cnn' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(['vertical', 'horizontal'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={kernelType === k}
                  onClick={() => setKernelType(k)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    kernelType === k
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                  }`}
                >
                  {KERNELS[k].name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => (i + 1) % 9)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--on-accent-primary)]"
            >
              <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bīdīt 3×3 logu ({slideIdx + 1}/9)</span>
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* 5x5 Input */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                1. Ieejas attēls (5×5 pikseļi, klikšķiniet)
              </p>
              <div className="mt-2.5 grid grid-cols-5 gap-1">
                {pixels.map((row, r) =>
                  row.map((val, c) => {
                    const inWindow =
                      r >= slideR && r < slideR + 3 && c >= slideC && c < slideC + 3;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        aria-pressed={Boolean(val)}
                        aria-label={`Pikselis (${r + 1}, ${c + 1}): ${val}`}
                        onClick={() =>
                          setPixels((prev) =>
                            prev.map((pr, ri) =>
                              pr.map((pv, ci) => (ri === r && ci === c ? (pv ? 0 : 1) : pv))
                            )
                          )
                        }
                        className={`aspect-square rounded font-mono text-xs font-semibold transition-colors ${
                          val
                            ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                        } ${inWindow ? 'ring-2 ring-[var(--accent-warm)]' : ''}`}
                      >
                        {val}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* 3x3 Filter */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                2. Konvolūcijas filtrs (3×3)
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {kernel.flat().map((v, i) => (
                  <div
                    key={i}
                    className="flex aspect-square items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono text-sm font-bold text-[var(--accent-warm)]"
                  >
                    {v > 0 ? `+${v}` : v}
                  </div>
                ))}
              </div>
            </div>

            {/* 3x3 Output Feature Map */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                3. Pazīmju karte (3×3 rezultāts)
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {featureMap.map((row, r) =>
                  row.map((val, c) => {
                    const active = r === slideR && c === slideC;
                    return (
                      <button
                        key={`f-${r}-${c}`}
                        type="button"
                        aria-pressed={active}
                        aria-label={`Pazīmju kartes pozīcija (${r + 1}, ${c + 1}): vērtība ${val}`}
                        onClick={() => setSlideIdx(r * 3 + c)}
                        className={`flex aspect-square items-center justify-center rounded font-mono text-sm font-bold ${
                          Math.abs(val) >= 2
                            ? 'bg-[var(--accent-secondary)] text-[var(--on-accent-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        } ${active ? 'ring-2 ring-[var(--accent-warm)]' : ''}`}
                      >
                        {val}
                      </button>
                    );
                  })
                )}
              </div>
              <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                Liela absolūtā vērtība norāda uz spēcīgu malu attēlā.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-LAB C: LSTM Memory Conveyor */}
      {subTab === 'lstm' && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-muted)]">
            Klikšķiniet uz vārdiem secībā, lai redzētu, kā LSTM atmiņas konveijers izlemj, ko paturēt un ko aizmirst.
          </p>
          <div className="flex flex-wrap gap-2">
            {LSTM_SEQUENCE.map((item, idx) => (
              <button
                key={item.word}
                type="button"
                aria-pressed={idx === lstmStep}
                onClick={() => setLstmStep(idx)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  idx === lstmStep
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                    : idx < lstmStep
                    ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-muted)]'
                }`}
              >
                {idx + 1}. {item.word}
              </button>
            ))}
          </div>

          <div className="grid gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 md:grid-cols-3">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Aizmirstības vārti (Forget Gate)</p>
              <p className="mt-1 font-mono text-lg font-bold text-[var(--accent-warm)] tabular-nums">
                {Math.round(LSTM_SEQUENCE[lstmStep].forget * 100)}%
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Zema vērtība nozīmē: saglabāt iepriekšējo kontekstu.
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Ieejas vārti (Input Gate)</p>
              <p className="mt-1 font-mono text-lg font-bold text-[var(--accent-secondary)] tabular-nums">
                {Math.round(LSTM_SEQUENCE[lstmStep].input * 100)}%
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Augsta vērtība ieraksta šo svarīgo vārdu ilgtermiņa šūnā.
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Aktīvā ilgtermiņa atmiņa</p>
              <p className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                {LSTM_SEQUENCE[lstmStep].memory}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
