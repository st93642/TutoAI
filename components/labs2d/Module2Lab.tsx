'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';

type Algo = 'bfs' | 'dfs' | 'astar';
type ToolMode = 'wall' | 'start' | 'goal';

const ROWS = 9;
const COLS = 14;

const DEFAULT_WALLS = new Set<string>([
  '1,4', '2,4', '3,4', '4,4', '5,4', '6,4',
  '2,9', '3,9', '4,9', '5,9', '6,9', '7,9',
  '6,5', '6,6', '2,7', '2,8',
]);

interface SearchStep {
  visited: string[];
  frontier: string[];
  current: string;
  g: number;
  h: number;
  f: number;
  path: string[];
}

function keyOf(r: number, c: number) {
  return `${r},${c}`;
}

function parseKey(k: string): [number, number] {
  const [r, c] = k.split(',').map(Number);
  return [r, c];
}

function manhattan(a: [number, number], b: [number, number]) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

function computeSearchSteps(
  algo: Algo,
  start: [number, number],
  goal: [number, number],
  walls: Set<string>
): SearchStep[] {
  const startKey = keyOf(start[0], start[1]);
  const goalKey = keyOf(goal[0], goal[1]);
  const steps: SearchStep[] = [];
  const visitedOrder: string[] = [];
  const visitedSet = new Set<string>();
  const cameFrom = new Map<string, string | null>([[startKey, null]]);
  const gScore = new Map<string, number>([[startKey, 0]]);

  const open: { key: string; priority: number }[] = [
    { key: startKey, priority: manhattan(start, goal) },
  ];
  const inOpen = new Set<string>([startKey]);

  const reconstruct = (endKey: string) => {
    const p: string[] = [];
    let cur: string | null | undefined = endKey;
    while (cur) {
      p.push(cur);
      cur = cameFrom.get(cur);
    }
    return p.reverse();
  };

  const dirs: [number, number][] = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ];

  while (open.length > 0) {
    let item: { key: string; priority: number };
    if (algo === 'bfs') {
      item = open.shift()!;
    } else if (algo === 'dfs') {
      item = open.pop()!;
    } else {
      open.sort((a, b) => a.priority - b.priority);
      item = open.shift()!;
    }
    inOpen.delete(item.key);

    if (visitedSet.has(item.key)) continue;
    visitedSet.add(item.key);
    visitedOrder.push(item.key);

    const [cr, cc] = parseKey(item.key);
    const g = gScore.get(item.key) ?? 0;
    const h = manhattan([cr, cc], goal);
    const f = g + h;

    if (item.key === goalKey) {
      steps.push({
        visited: [...visitedOrder],
        frontier: open.map((o) => o.key),
        current: item.key,
        g,
        h,
        f,
        path: reconstruct(goalKey),
      });
      return steps;
    }

    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
      const nk = keyOf(nr, nc);
      if (walls.has(nk) || visitedSet.has(nk)) continue;

      const tentativeG = g + 1;
      if (!gScore.has(nk) || tentativeG < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, tentativeG);
        cameFrom.set(nk, item.key);
        const nh = manhattan([nr, nc], goal);
        const priority = algo === 'astar' ? tentativeG + nh : tentativeG;
        if (!inOpen.has(nk)) {
          open.push({ key: nk, priority });
          inOpen.add(nk);
        } else if (algo === 'astar') {
          const pending = open.find((node) => node.key === nk)!;
          pending.priority = priority;
        }
      }
    }

    steps.push({
      visited: [...visitedOrder],
      frontier: open.map((o) => o.key),
      current: item.key,
      g,
      h,
      f,
      path: [],
    });
  }

  return steps;
}

interface MinimaxBranch {
  moveLabel: string;
  cellIdx: number;
  score: number;
  reply: string;
  outcome: string;
}

// Board state: X to move (MAX) -> [X, O, X, _, O, _, _, _, _]
const MINIMAX_BASE = ['X', 'O', 'X', '', 'O', '', '', '', ''];
const MINIMAX_BRANCHES: MinimaxBranch[] = [
  {
    moveLabel: 'Gājiens apakšā vidū (bloķē O)',
    cellIdx: 7,
    score: 0,
    reply: 'O mēģina stūri → X bloķē → Neizšķirts',
    outcome: 'Optimāls (0)',
  },
  {
    moveLabel: 'Gājiens kreisajā stūrī',
    cellIdx: 6,
    score: -1,
    reply: 'O liek apakšā vidū un savāc 3 pēc kārtas!',
    outcome: 'Zaudējums (−1)',
  },
  {
    moveLabel: 'Gājiens labajā vidū',
    cellIdx: 5,
    score: -1,
    reply: 'O uzreiz liek apakšā vidū un uzvar!',
    outcome: 'Zaudējums (−1)',
  },
];

export function Module2Lab({
  selectedAlgo,
  onAlgoChange,
}: {
  selectedAlgo?: Algo;
  onAlgoChange?: (algo: Algo) => void;
}) {
  const [internalAlgo, setInternalAlgo] = useState<Algo>('astar');
  const algo = selectedAlgo ?? internalAlgo;
  const setAlgo = (next: Algo) => {
    setInternalAlgo(next);
    onAlgoChange?.(next);
    setStepIndex(0);
    setPlaying(false);
  };

  const [tool, setTool] = useState<ToolMode>('wall');
  const [walls, setWalls] = useState<Set<string>>(() => new Set(DEFAULT_WALLS));
  const [start, setStart] = useState<[number, number]>([4, 1]);
  const [goal, setGoal] = useState<[number, number]>([4, 12]);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [activeBranch, setActiveBranch] = useState(0);

  const steps = useMemo(
    () => computeSearchSteps(algo, start, goal, walls),
    [algo, start, goal, walls]
  );

  const currentStep = steps[Math.min(stepIndex, Math.max(0, steps.length - 1))];

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((i) => Math.min(i + 1, steps.length - 1));
    }, 55);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, steps.length]);

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      const k = keyOf(r, c);
      const startK = keyOf(start[0], start[1]);
      const goalK = keyOf(goal[0], goal[1]);

      if (tool === 'start') {
        if (k === goalK) return;
        setWalls((prev) => {
          const next = new Set(prev);
          next.delete(k);
          return next;
        });
        setStart([r, c]);
      } else if (tool === 'goal') {
        if (k === startK) return;
        setWalls((prev) => {
          const next = new Set(prev);
          next.delete(k);
          return next;
        });
        setGoal([r, c]);
      } else {
        if (k === startK || k === goalK) return;
        setWalls((prev) => {
          const next = new Set(prev);
          if (next.has(k)) next.delete(k);
          else next.add(k);
          return next;
        });
      }
      setStepIndex(0);
      setPlaying(false);
    },
    [tool, start, goal]
  );

  const visitedSet = useMemo(() => new Set(currentStep?.visited ?? []), [currentStep]);
  const frontierSet = useMemo(() => new Set(currentStep?.frontier ?? []), [currentStep]);
  const pathSet = useMemo(() => new Set(currentStep?.path ?? []), [currentStep]);

  const resetMaze = () => {
    setWalls(new Set(DEFAULT_WALLS));
    setStart([4, 1]);
    setGoal([4, 12]);
    setStepIndex(0);
    setPlaying(false);
  };

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1">
          {(
            [
              { id: 'bfs', label: 'BFS (Plašumā)' },
              { id: 'dfs', label: 'DFS (Dziļumā)' },
              { id: 'astar', label: 'A* (Heiristika)' },
            ] as { id: Algo; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={algo === item.id}
              onClick={() => setAlgo(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                algo === item.id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'wall', label: 'Zīmēt sienu' },
              { id: 'start', label: 'Pārvietot Sākumu (S)' },
              { id: 'goal', label: 'Pārvietot Mērķi (M)' },
            ] as { id: ToolMode; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tool === t.id}
              onClick={() => setTool(t.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tool === t.id
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid + Live Metrics */}
      <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
        <div className="overflow-x-auto">
          <div
            className="grid gap-0.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 sm:gap-1 sm:p-2.5"
            style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: ROWS }).map((_, r) =>
              Array.from({ length: COLS }).map((__, c) => {
                const k = keyOf(r, c);
                const isStart = r === start[0] && c === start[1];
                const isGoal = r === goal[0] && c === goal[1];
                const isWall = walls.has(k);
                const isPath = pathSet.has(k);
                const isCurrent = currentStep?.current === k;
                const isVisited = visitedSet.has(k);
                const isFrontier = frontierSet.has(k);

                let cellStyle = 'bg-[var(--bg-surface)] text-[var(--text-muted)]';
                if (isWall) cellStyle = 'bg-[var(--text-primary)] opacity-85 text-transparent';
                else if (isStart) cellStyle = 'bg-[var(--accent-secondary)] text-[var(--on-accent-primary)] font-bold';
                else if (isGoal) cellStyle = 'bg-[var(--accent-warm)] text-[var(--on-accent-primary)] font-bold';
                else if (isPath) cellStyle = 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)] font-semibold';
                else if (isCurrent) cellStyle = 'bg-[var(--accent-warm)]/80 text-[var(--on-accent-primary)]';
                else if (isVisited) cellStyle = 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]';
                else if (isFrontier) cellStyle = 'bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]';

                const cellState = isStart
                  ? 'Sākums'
                  : isGoal
                  ? 'Mērķis'
                  : isWall
                  ? 'Siena'
                  : isPath
                  ? 'Atrastais ceļš'
                  : isVisited
                  ? 'Apmeklēta'
                  : 'Brīva';

                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    className={`aspect-square min-h-6 w-full rounded text-[11px] font-mono transition-colors ${cellStyle}`}
                    title={`Šūna (${r + 1}, ${c + 1}) — ${cellState}`}
                    aria-label={`Rinda ${r + 1}, kolonna ${c + 1}: ${cellState}`}
                  >
                    {isStart ? 'S' : isGoal ? 'M' : isPath ? '•' : ''}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Metrics & Playback Deck */}
        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
          <div className="space-y-3">
            <p className="font-display text-xs font-semibold text-[var(--text-primary)]">
              Algoritma rādītāji
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
              <div className="rounded-lg bg-[var(--bg-surface)] p-2.5 border border-[var(--border-hairline)]">
                <span className="block text-[11px] text-[var(--text-muted)]">Apmeklētas</span>
                <span className="font-mono text-base font-semibold text-[var(--text-primary)]">
                  {currentStep?.visited.length ?? 0}
                </span>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] p-2.5 border border-[var(--border-hairline)]">
                <span className="block text-[11px] text-[var(--text-muted)]">Ceļa garums</span>
                <span className="font-mono text-base font-semibold text-[var(--accent-primary)]">
                  {currentStep && currentStep.path.length > 0 ? currentStep.path.length - 1 : '—'}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Veiktais ceļš g(n):</span>
                <span className="font-semibold text-[var(--text-primary)]">{currentStep?.g ?? 0}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-[var(--text-muted)]">Heiristika h(n):</span>
                <span className="font-semibold text-[var(--accent-secondary)]">{currentStep?.h ?? 0}</span>
              </div>
              <div className="mt-1 flex justify-between border-t border-[var(--border-hairline)] pt-1">
                <span className="text-[var(--text-muted)]">Kopā f(n) = g + h:</span>
                <span className="font-semibold text-[var(--accent-primary)]">{currentStep?.f ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p role="status" className="text-sm font-semibold text-[var(--text-muted)]">
              {stepIndex === steps.length - 1
                ? currentStep.path.length ? 'Mērķis sasniegts' : 'Ceļš līdz mērķim nav atrasts'
                : `Solis ${stepIndex + 1} no ${steps.length}`}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (stepIndex >= steps.length - 1) setStepIndex(0);
                  setPlaying((p) => !p);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-2 text-xs font-medium text-[var(--on-accent-primary)] transition-opacity hover:opacity-90"
              >
                {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{playing ? 'Pauze' : 'Atskaņot'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIndex((i) => Math.min(i + 1, steps.length - 1));
                }}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-45"
                title="Solis uz priekšu"
                aria-label="Solis uz priekšu"
                disabled={stepIndex === steps.length - 1}
              >
                <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={resetMaze}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Atiestatīt labirintu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mini Minimax Game Tree */}
      <div className="border-t border-[var(--border-hairline)] pt-6">
        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          Spēļu koka (Minimax) piemērs: Krustiņi–nullītes (gājiens X)
        </h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Noklikšķiniet uz kāda no trim iespējamajiem X gājieniem, lai redzētu, kā pretinieks (O — MIN) reaģē koka nākamajā līmenī.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-[150px_1fr]">
          {/* Preview mini-board */}
          <div className="grid grid-cols-3 gap-1.5 self-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-2.5">
            {MINIMAX_BASE.map((val, idx) => {
              const isSelectedMove = MINIMAX_BRANCHES[activeBranch].cellIdx === idx;
              return (
                <div
                  key={idx}
                  className={`flex aspect-square items-center justify-center rounded-md font-mono text-sm font-bold ${
                    isSelectedMove
                      ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                  }`}
                >
                  {isSelectedMove ? 'X' : val}
                </div>
              );
            })}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {MINIMAX_BRANCHES.map((branch, idx) => {
              const active = idx === activeBranch;
              return (
                <button
                  key={branch.moveLabel}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveBranch(idx)}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <div>
                    <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                      MAX (X) zars #{idx + 1}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                      {branch.moveLabel}
                    </p>
                    <p className="mt-2 text-xs leading-snug text-[var(--text-muted)]">
                      MIN (O): {branch.reply}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-[var(--border-hairline)] pt-2 font-mono text-xs font-semibold">
                    <span
                      className={
                        branch.score >= 0
                          ? 'text-[var(--accent-secondary)]'
                          : 'text-[var(--accent-error)]'
                      }
                    >
                      {branch.outcome}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
