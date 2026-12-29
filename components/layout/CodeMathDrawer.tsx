'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Code2, Copy, Sigma } from 'lucide-react';

interface CodeMathDrawerProps {
  expanded: boolean;
  onToggle: () => void;
  mathTitle: string;
  mathLines: { label: string; formula: string; note: string }[];
  pythonTitle: string;
  pythonCode: string;
}

export function CodeMathDrawer({
  expanded,
  onToggle,
  mathTitle,
  mathLines,
  pythonTitle,
  pythonCode,
}: CodeMathDrawerProps) {
  const [tab, setTab] = useState<'math' | 'python'>('math');
  const [copyStatus, setCopyStatus] = useState<'ready' | 'copied' | 'failed'>('ready');
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pythonCode);
      setCopyStatus('copied');
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopyStatus('ready'), 1800);
    } catch {
      setCopyStatus('failed');
    }
  };

  return (
    <section id="code" className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--bg-subtle)]/60"
      >
        <div>
          <p className="lesson-step text-[var(--accent-primary)]">
            4. solis · Padziļināti
          </p>
          <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
            Matemātika un Python kods
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] whitespace-nowrap shrink-0">
          <span className="hidden sm:inline">{expanded ? 'Sakļaut' : 'Atvērt'}</span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-[var(--border-hairline)] p-3 sm:p-5">
          <div className="mb-4 inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              aria-pressed={tab === 'math'}
              onClick={() => setTab('math')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                tab === 'math'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sigma className="h-3.5 w-3.5" />
              <span>Matemātika</span>
            </button>
            <button
              type="button"
              aria-pressed={tab === 'python'}
              onClick={() => setTab('python')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                tab === 'python'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Python kods</span>
            </button>
          </div>

          {tab === 'math' ? (
            <div className="space-y-3">
              <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {mathTitle}
              </h4>
              <div className="grid gap-3 md:grid-cols-2">
                {mathLines.map((line) => (
                  <div
                    key={line.label}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
                  >
                    <p className="text-xs font-medium text-[var(--text-muted)]">{line.label}</p>
                    <p className="mt-2 font-mono text-sm font-semibold text-[var(--accent-primary)]">
                      {line.formula}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {line.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {pythonTitle}
                </h4>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] whitespace-nowrap"
                >
                  {copyStatus === 'copied' ? <Check className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{copyStatus === 'copied' ? 'Nokopēts' : 'Kopēt kodu'}</span>
                </button>
              </div>
              <p className="mb-2 text-xs text-[var(--text-muted)]">
                Python piemērs izpildei lokālā vidē.
                {pythonCode.includes('import numpy') && ' Nepieciešams NumPy.'}
                {pythonCode.includes('import pandas') && ' Nepieciešams pandas.'}
                {pythonCode.includes('tensorflow') && ' Nepieciešams TensorFlow.'}
              </p>
              {copyStatus === 'failed' && <p role="alert" className="mb-2 text-sm text-[var(--accent-error)]">Kopēšana neizdevās. Atlasiet kodu un kopējiet to manuāli.</p>}
              <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
                <code>{pythonCode}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
