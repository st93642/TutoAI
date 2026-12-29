'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '@/data/glossary';
import { CURRICULUM_MODULES } from '@/data/curriculum';

interface GlossaryViewProps {
  onGoToModule: (moduleId: number) => void;
}

export function GlossaryView({ onGoToModule }: GlossaryViewProps) {
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<number | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (moduleFilter !== 'all' && entry.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return (
        entry.lv.toLowerCase().includes(q) ||
        entry.en.toLowerCase().includes(q) ||
        entry.shortDef.toLowerCase().includes(q)
      );
    });
  }, [query, moduleFilter]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          LV / EN Mākslīgā intelekta terminu vārdnīca
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Visi kursā izmantotie termini latviešu valodā kopā ar starptautiskajiem angļu ekvivalentiem, vienkāršu skaidrojumu un dzīves piemēru.
        </p>
      </header>

      {/* Search & Module Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Meklēt latviski vai angliski (piem., Backpropagation, heiristika, Beijess)..."
            className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setModuleFilter('all')}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              moduleFilter === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            Visi ({GLOSSARY_ENTRIES.length})
          </button>
          {CURRICULUM_MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setModuleFilter(m.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                moduleFilter === m.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              M{m.id}. {m.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          Netika atrasts neviens termins meklējumam “{query}”.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
            >
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {entry.lv}
                  </h2>
                  <span className="font-mono text-xs text-[var(--accent-primary)]">
                    {entry.en}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  {entry.shortDef}
                </p>
                <p className="mt-2.5 text-xs text-[var(--text-muted)]">
                  <strong className="text-[var(--text-primary)]">Piemērs:</strong> {entry.example}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-xs">
                <span className="font-mono text-[var(--text-muted)]">{entry.moduleId}. modulis</span>
                <button
                  type="button"
                  onClick={() => onGoToModule(entry.moduleId)}
                  className="font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Atvērt moduli →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
