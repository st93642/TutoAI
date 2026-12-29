'use client';

import React, { useMemo, useState } from 'react';
import { RotateCcw, Sparkles, StepForward } from 'lucide-react';
import { fitLinearClassifier } from '@/lib/linear-classifier';

type MLMode = 'linear' | 'logistic' | 'knn' | 'svm' | 'kmeans';

const INITIAL_PROBE = { x: 49, y: 50 };
const INITIAL_COORDINATES = { x: String(INITIAL_PROBE.x), y: String(INITIAL_PROBE.y) };

interface DataPt {
  x: number; // 0..100
  y: number; // 0..100
  cls: 0 | 1;
}

const INITIAL_LINEAR: DataPt[] = [
  { x: 14, y: 22, cls: 0 },
  { x: 24, y: 31, cls: 0 },
  { x: 35, y: 36, cls: 0 },
  { x: 46, y: 52, cls: 0 },
  { x: 58, y: 57, cls: 0 },
  { x: 70, y: 74, cls: 0 },
  { x: 82, y: 80, cls: 0 },
];

const INITIAL_CLASSES: DataPt[] = [
  { x: 18, y: 26, cls: 0 },
  { x: 26, y: 34, cls: 0 },
  { x: 22, y: 46, cls: 0 },
  { x: 36, y: 28, cls: 0 },
  { x: 32, y: 42, cls: 0 },
  { x: 64, y: 60, cls: 1 },
  { x: 72, y: 74, cls: 1 },
  { x: 78, y: 56, cls: 1 },
  { x: 60, y: 76, cls: 1 },
  { x: 82, y: 70, cls: 1 },
];

const RAW_TABLE = [
  { name: 'Anna', age: 26, salary: 1400, city: 'Rīga' },
  { name: 'Jānis', age: null as number | null, salary: 2200, city: 'Liepāja' },
  { name: 'Līga', age: 44, salary: 3600, city: 'Rīga' },
  { name: 'Māris', age: 32, salary: 1800, city: 'Valmiera' },
];

export function Module6Lab() {
  const [mode, setMode] = useState<MLMode>('linear');
  const [points, setPoints] = useState<DataPt[]>(INITIAL_LINEAR);
  const [activeClass, setActiveClass] = useState<0 | 1>(0);
  const [coordinates, setCoordinates] = useState(INITIAL_COORDINATES);

  // Linear regression manual slope/intercept
  const [slope, setSlope] = useState(0.65);
  const [intercept, setIntercept] = useState(14);

  // k-NN controls
  const [kVal, setKVal] = useState(3);
  const [probe, setProbe] = useState(INITIAL_PROBE);

  // k-Means centroids
  const [centroids, setCentroids] = useState<{ x: number; y: number }[]>([
    { x: 25, y: 75 },
    { x: 75, y: 25 },
  ]);

  // Preprocessing toggles
  const [imputeNan, setImputeNan] = useState(false);
  const [normalize, setNormalize] = useState(false);
  const [oneHot, setOneHot] = useState(false);

  const switchMode = (next: MLMode) => {
    setMode(next);
    setCoordinates(INITIAL_COORDINATES);
    setProbe(INITIAL_PROBE);
    if (next === 'linear') {
      setPoints(INITIAL_LINEAR);
    } else {
      setPoints(INITIAL_CLASSES);
      if (next === 'kmeans') {
        setCentroids([
          { x: 25, y: 75 },
          { x: 75, y: 25 },
        ]);
      }
    }
  };

  // Ordinary Least Squares auto-fit
  const autoFitLinear = () => {
    if (points.length < 2) return;
    const n = points.length;
    const meanX = points.reduce((s, p) => s + p.x, 0) / n;
    const meanY = points.reduce((s, p) => s + p.y, 0) / n;
    let num = 0;
    let den = 0;
    for (const p of points) {
      num += (p.x - meanX) * (p.y - meanY);
      den += (p.x - meanX) ** 2;
    }
    const w = den > 0 ? num / den : 0;
    const b = meanY - w * meanX;
    setSlope(Number(w.toFixed(2)));
    setIntercept(Number(b.toFixed(1)));
  };

  const mse = useMemo(() => {
    if (points.length === 0) return 0;
    const sumSq = points.reduce((acc, p) => {
      const pred = slope * p.x + intercept;
      return acc + (p.y - pred) ** 2;
    }, 0);
    return sumSq / points.length;
  }, [points, slope, intercept]);

  // k-NN computation
  const knnResult = useMemo(() => {
    const sorted = points
      .map((p, idx) => ({
        ...p,
        idx,
        dist: Math.hypot(p.x - probe.x, p.y - probe.y),
      }))
      .sort((a, b) => a.dist - b.dist);
    const nearest = sorted.slice(0, Math.min(kVal, sorted.length));
    const votes1 = nearest.filter((n) => n.cls === 1).length;
    const predicted: 0 | 1 = votes1 > nearest.length / 2 ? 1 : 0;
    const radius = nearest[nearest.length - 1]?.dist ?? 10;
    return { nearest, predicted, radius };
  }, [points, probe, kVal]);

  const separator = useMemo(() => {
    if (mode !== 'logistic' && mode !== 'svm') {
      return { valid: false, x1: 0, y1: 0, x2: 0, y2: 0, nx: 1, ny: 0, margin: 0 };
    }
    const { wx, wy, bias } = fitLinearClassifier(points, mode === 'svm' ? 'svm' : 'logistic');
    const norm = Math.hypot(wx, wy);
    const valid = norm > 1e-6 && points.some(p => p.cls === 0) && points.some(p => p.cls === 1);
    const nx = valid ? wx / norm : 1;
    const ny = valid ? wy / norm : 0;
    const distance = valid ? -bias * 50 / norm : 0;
    const cx = 50 + distance * nx;
    const cy = 50 + distance * ny;
    return {
      valid,
      x1: cx + ny * 100,
      y1: cy - nx * 100,
      x2: cx - ny * 100,
      y2: cy + nx * 100,
      nx,
      ny,
      margin: valid ? 50 / norm : 0,
    };
  }, [points, mode]);

  // k-Means single step
  const stepKMeans = () => {
    const groups: [DataPt[], DataPt[]] = [[], []];
    points.forEach((p) => {
      const d0 = Math.hypot(p.x - centroids[0].x, p.y - centroids[0].y);
      const d1 = Math.hypot(p.x - centroids[1].x, p.y - centroids[1].y);
      groups[d0 <= d1 ? 0 : 1].push(p);
    });
    setCentroids((prev) =>
      prev.map((c, idx) => {
        const g = groups[idx];
        if (g.length === 0) return c;
        return {
          x: g.reduce((s, p) => s + p.x, 0) / g.length,
          y: g.reduce((s, p) => s + p.y, 0) / g.length,
        };
      })
    );
  };

  const placePoint = (x: number, y: number) => {
    if (![x, y].every(n => Number.isInteger(n) && n >= 0 && n <= 100)) return;
    setCoordinates({ x: String(x), y: String(y) });
    if (mode === 'knn') {
      setProbe({ x, y });
    } else {
      setPoints((prev) => [...prev, { x, y, cls: mode === 'linear' ? 0 : activeClass }]);
    }
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const transform = e.currentTarget.getScreenCTM();
    if (!transform) return;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(transform.inverse());
    placePoint(Math.round(point.x), Math.round(100 - point.y));
  };

  const lastPoint = points[points.length - 1];
  const addedPoint = points.length > (mode === 'linear' ? INITIAL_LINEAR : INITIAL_CLASSES).length;

  return (
    <div className="space-y-8">
      {/* Mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg bg-[var(--bg-subtle)] p-1">
          {(
            [
              { id: 'linear', label: 'Lineārā regresija' },
              { id: 'logistic', label: 'Loģistiskā regr.' },
              { id: 'knn', label: 'k-NN' },
              { id: 'svm', label: 'SVM josla' },
              { id: 'kmeans', label: 'k-Means' },
            ] as { id: MLMode; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => switchMode(m.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === m.id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => switchMode(mode)}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Atiestatīt punktus</span>
        </button>
      </div>

      {/* Interactive 2D ML Canvas + Controls */}
      <div className="grid gap-6 lg:grid-cols-[1fr_250px]">
        <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label="Interaktīvs mašīnmācīšanās datu grafiks"
            onClick={handleSvgClick}
            className="mx-auto aspect-square w-full max-w-[410px] cursor-crosshair select-none rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
          >
            {/* Subtle coordinate grid */}
            {[20, 40, 60, 80].map((v) => (
              <React.Fragment key={v}>
                <line x1={v} y1={0} x2={v} y2={100} stroke="var(--border-hairline)" strokeWidth="0.4" />
                <line x1={0} y1={v} x2={100} y2={v} stroke="var(--border-hairline)" strokeWidth="0.4" />
              </React.Fragment>
            ))}

            {/* Linear Regression line + squared error boxes */}
            {mode === 'linear' && (
              <>
                {points.map((p, idx) => {
                  const predY = slope * p.x + intercept;
                  const err = Math.abs(p.y - predY);
                  const topSvg = 100 - Math.max(p.y, predY);
                  return (
                    <rect
                      key={`sq-${idx}`}
                      x={p.x}
                      y={topSvg}
                      width={err}
                      height={err}
                      fill="var(--accent-warm)"
                      fillOpacity="0.16"
                      stroke="var(--accent-warm)"
                      strokeWidth="0.35"
                    />
                  );
                })}
                <line
                  x1={0}
                  y1={100 - intercept}
                  x2={100}
                  y2={100 - (slope * 100 + intercept)}
                  stroke="var(--accent-primary)"
                  strokeWidth="1.4"
                />
              </>
            )}

            {/* Logistic / SVM decision boundary */}
            {(mode === 'logistic' || mode === 'svm') && separator.valid && (
              <>
                <line
                  x1={separator.x1}
                  y1={100 - separator.y1}
                  x2={separator.x2}
                  y2={100 - separator.y2}
                  stroke="var(--accent-primary)"
                  strokeWidth="1.3"
                />
                {mode === 'svm' && (
                  <>
                    <line
                      x1={separator.x1 + separator.nx * separator.margin}
                      y1={100 - (separator.y1 + separator.ny * separator.margin)}
                      x2={separator.x2 + separator.nx * separator.margin}
                      y2={100 - (separator.y2 + separator.ny * separator.margin)}
                      stroke="var(--accent-secondary)"
                      strokeWidth="0.8"
                      strokeDasharray="2 2"
                    />
                    <line
                      x1={separator.x1 - separator.nx * separator.margin}
                      y1={100 - (separator.y1 - separator.ny * separator.margin)}
                      x2={separator.x2 - separator.nx * separator.margin}
                      y2={100 - (separator.y2 - separator.ny * separator.margin)}
                      stroke="var(--accent-warm)"
                      strokeWidth="0.8"
                      strokeDasharray="2 2"
                    />
                  </>
                )}
              </>
            )}

            {/* k-NN radius & connecting lines */}
            {mode === 'knn' && (
              <>
                <circle
                  cx={probe.x}
                  cy={100 - probe.y}
                  r={knnResult.radius}
                  fill="var(--accent-primary)"
                  fillOpacity="0.1"
                  stroke="var(--accent-primary)"
                  strokeWidth="0.7"
                  strokeDasharray="2 1.5"
                />
                {knnResult.nearest.map((n) => (
                  <line
                    key={`nn-${n.idx}`}
                    x1={probe.x}
                    y1={100 - probe.y}
                    x2={n.x}
                    y2={100 - n.y}
                    stroke="var(--text-muted)"
                    strokeWidth="0.5"
                  />
                ))}
                <circle
                  cx={probe.x}
                  cy={100 - probe.y}
                  r="3.2"
                  fill={knnResult.predicted === 1 ? 'var(--accent-warm)' : 'var(--accent-secondary)'}
                  stroke="var(--text-primary)"
                  strokeWidth="1"
                />
              </>
            )}

            {/* Data points */}
            {points.map((p, idx) => {
              let fill = 'var(--accent-primary)';
              if (mode === 'kmeans') {
                const d0 = Math.hypot(p.x - centroids[0].x, p.y - centroids[0].y);
                const d1 = Math.hypot(p.x - centroids[1].x, p.y - centroids[1].y);
                fill = d0 <= d1 ? 'var(--accent-secondary)' : 'var(--accent-warm)';
              } else if (mode !== 'linear') {
                fill = p.cls === 0 ? 'var(--accent-secondary)' : 'var(--accent-warm)';
              }
              return (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={100 - p.y}
                  r="2.4"
                  fill={fill}
                  stroke="var(--bg-surface)"
                  strokeWidth="0.6"
                />
              );
            })}

            {/* k-Means centroids */}
            {mode === 'kmeans' &&
              centroids.map((c, idx) => (
                <g key={`c-${idx}`}>
                  <circle
                    cx={c.x}
                    cy={100 - c.y}
                    r="3.8"
                    fill={idx === 0 ? 'var(--accent-secondary)' : 'var(--accent-warm)'}
                    stroke="var(--text-primary)"
                    strokeWidth="1"
                  />
                  <text
                    x={c.x}
                    y={100 - c.y + 1.3}
                    fontSize="3.8"
                    textAnchor="middle"
                    fill="var(--on-accent-primary)"
                    fontWeight="700"
                  >
                    C{idx + 1}
                  </text>
                </g>
              ))}
          </svg>
          <form
            className="mx-auto mt-3 max-w-[410px]"
            onSubmit={(event) => {
              event.preventDefault();
              placePoint(Number(coordinates.x), Number(coordinates.y));
            }}
          >
            <p className="text-sm text-[var(--text-muted)]">
              Izvēlieties vietu grafikā vai ievadiet koordinātas no 0 līdz 100.
            </p>
            <div className="mt-2 flex flex-wrap items-end gap-2">
              {(['x', 'y'] as const).map(axis => (
                <label key={axis} className="min-w-20 flex-1 text-sm font-semibold">
                  {axis.toUpperCase()}
                  <input type="number" min={0} max={100} step={1} required inputMode="numeric"
                    className="form-field mt-1 h-10 px-2 py-1 font-normal tabular-nums"
                    value={coordinates[axis]}
                    onChange={event => setCoordinates({ ...coordinates, [axis]: event.target.value })} />
                </label>
              ))}
              <button type="submit"
                className="min-h-10 grow rounded-lg bg-[var(--accent-primary)] px-3 py-2 text-sm font-semibold text-[var(--on-accent-primary)] hover:opacity-90">
                {mode === 'knn' ? 'Pārvietot testa punktu' : 'Pievienot punktu'}
              </button>
            </div>
            <p role="status" className="mt-2 text-sm text-[var(--text-muted)] tabular-nums">
              {mode === 'knn'
                ? `Testa punkts (${probe.x}, ${probe.y}) · Prognoze ${knnResult.predicted === 0 ? 'A' : 'B'}`
                : `Punktu skaits ${points.length}${addedPoint ? ` · Pievienots (${lastPoint.x}, ${lastPoint.y})` : ''}`}
            </p>
          </form>
        </div>

        {/* Context Controls */}
        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          {mode === 'linear' && (
            <div className="space-y-4">
              <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Taisnes y = w·x + b parametri
              </p>
              <label className="block">
                <div className="flex justify-between text-xs">
                  <span>Slīpums (w)</span>
                  <span className="font-mono tabular-nums">{slope.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={-0.5}
                  max={1.5}
                  step={0.05}
                  value={slope}
                  onChange={(e) => setSlope(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="block">
                <div className="flex justify-between text-xs">
                  <span>Nobīde (b)</span>
                  <span className="font-mono tabular-nums">{intercept.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={60}
                  step={1}
                  value={intercept}
                  onChange={(e) => setIntercept(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-xs tabular-nums">
                <span className="block text-[var(--text-muted)]">Kvadrātiskā kļūda (MSE):</span>
                <span className="text-base font-bold text-[var(--accent-warm)]">
                  {mse.toFixed(1)}
                </span>
              </div>
              <button
                type="button"
                onClick={autoFitLinear}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-2 text-xs font-medium text-[var(--on-accent-primary)] hover:opacity-90"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Automātiski pielāgot (OLS)</span>
              </button>
            </div>
          )}

          {(mode === 'logistic' || mode === 'svm') && (
            <div className="space-y-4">
              <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
                Jaunā punkta klase
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-pressed={activeClass === 0}
                  onClick={() => setActiveClass(0)}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium ${
                    activeClass === 0
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                  }`}
                >
                  A klase (Zaļa)
                </button>
                <button
                  type="button"
                  aria-pressed={activeClass === 1}
                  onClick={() => setActiveClass(1)}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium ${
                    activeClass === 1
                      ? 'border-[var(--accent-warm)] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                  }`}
                >
                  B klase (Dzeltena)
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {mode === 'svm'
                  ? 'Lineārais SVM aptuveni minimizē eņģes zudumu ar regularizāciju. Pārtrauktās līnijas rāda aprēķinātās malas; punkti var atrasties arī joslā.'
                  : 'Loģistiskā regresija novērtē B klases varbūtību. Attēlotā robeža atbilst varbūtībai 0,5.'}
              </p>
              {!separator.valid && <p className="text-xs text-[var(--text-muted)]">
                Robežu nevar attēlot. Pievienojiet abu klašu atšķirīgus punktus.
              </p>}
            </div>
          )}

          {mode === 'knn' && (
            <div className="space-y-4">
              <label className="block">
                <div className="flex justify-between text-xs font-medium">
                  <span>Kaimiņu skaits (k)</span>
                  <span className="font-mono text-[var(--accent-primary)] tabular-nums">
                    k = {kVal}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={9}
                  step={2}
                  value={kVal}
                  onChange={(e) => setKVal(Number(e.target.value))}
                  className="mt-1.5 w-full"
                />
              </label>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs">
                <span className="text-[var(--text-muted)]">Prognozētā klase:</span>
                <p className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                  {knnResult.predicted === 0 ? 'A klase (Zaļā)' : 'B klase (Dzeltenā)'}
                </p>
              </div>
            </div>
          )}

          {mode === 'kmeans' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Neuzraudzītā mācīšanās: spiediet soli pa solim, lai centroīdi C1 un C2 pārvietotos uz savu punktu grupu viduspunktu.
              </p>
              <button
                type="button"
                onClick={stepKMeans}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-2 text-xs font-medium text-[var(--on-accent-primary)] hover:opacity-90"
              >
                <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pārrēķināt centroīdus (1 solis)</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Data Preprocessing Mini-Lab */}
      <div className="border-t border-[var(--border-hairline)] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Datu priekšapstrādes laboratorija (NumPy / Pandas)
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Ieslēdziet soļus, lai redzētu, kā “netīra” tabula tiek sagatavota mašīnmācīšanās modelim.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={imputeNan}
              onClick={() => setImputeNan((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                imputeNan
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
              }`}
            >
              1. Aizpildīt NaN (mediāna)
            </button>
            <button
              type="button"
              aria-pressed={normalize}
              onClick={() => setNormalize((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                normalize
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
              }`}
            >
              2. Normalizēt Algu [0–1]
            </button>
            <button
              type="button"
              aria-pressed={oneHot}
              onClick={() => setOneHot((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                oneHot
                  ? 'border-[var(--accent-warm)] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)]'
              }`}
            >
              3. One-Hot pilsēta
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-hairline)]">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)]">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Vārds</th>
                <th className="px-3.5 py-2.5 font-semibold">Vecums</th>
                <th className="px-3.5 py-2.5 font-semibold">
                  {normalize ? 'Alga_norm [0..1]' : 'Alga (€)'}
                </th>
                {!oneHot ? (
                  <th className="px-3.5 py-2.5 font-semibold">Pilsēta</th>
                ) : (
                  <>
                    <th className="px-3.5 py-2.5 font-mono font-semibold">Rīga</th>
                    <th className="px-3.5 py-2.5 font-mono font-semibold">Liepāja</th>
                    <th className="px-3.5 py-2.5 font-mono font-semibold">Valmiera</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {RAW_TABLE.map((row) => {
                const ageDisplay =
                  row.age === null ? (imputeNan ? '32 (aizpildīts)' : 'NaN') : String(row.age);
                const salDisplay = normalize
                  ? ((row.salary - 1400) / (3600 - 1400)).toFixed(2)
                  : `${row.salary}`;
                return (
                  <tr key={row.name}>
                    <td className="px-3.5 py-2.5 font-medium text-[var(--text-primary)]">
                      {row.name}
                    </td>
                    <td
                      className={`px-3.5 py-2.5 font-mono ${
                        row.age === null
                          ? imputeNan
                            ? 'text-[var(--accent-secondary)] font-semibold'
                            : 'text-[var(--accent-error)] font-semibold'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {ageDisplay}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[var(--accent-primary)]">
                      {salDisplay}
                    </td>
                    {!oneHot ? (
                      <td className="px-3.5 py-2.5 text-[var(--text-muted)]">{row.city}</td>
                    ) : (
                      <>
                        <td className="px-3.5 py-2.5 font-mono">{row.city === 'Rīga' ? 1 : 0}</td>
                        <td className="px-3.5 py-2.5 font-mono">{row.city === 'Liepāja' ? 1 : 0}</td>
                        <td className="px-3.5 py-2.5 font-mono">{row.city === 'Valmiera' ? 1 : 0}</td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
