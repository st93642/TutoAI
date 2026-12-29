'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '@/data/glossary';
import { CURRICULUM_MODULES, getModuleById } from '@/data/curriculum';

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function GlossaryView() {
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<number | 'all'>('all');

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (moduleFilter !== 'all' && entry.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return [entry.lv, entry.en, entry.shortDef, entry.example].some((text) => normalize(text).includes(q));
    });
  }, [query, moduleFilter]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          MI terminu vārdnīca
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
          Kursa termini latviešu un angļu valodā ar skaidrojumiem un piemēriem.
        </p>
      </header>

      {/* Search & Module Filter */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Meklēt latviski vai angliski" aria-label="Meklēt terminu"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3 pr-4 pl-11" />
          </div>
          <select aria-label="Filtrēt pēc moduļa" value={moduleFilter}
            onChange={(event) => setModuleFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
            <option value="all">Visi moduļi</option>
            {CURRICULUM_MODULES.map((m) => <option key={m.id} value={m.id}>{m.id}. {m.shortTitle}</option>)}
          </select>
        </div>
        <div className="flex items-center justify-between text-sm">
          <p role="status" className="text-[var(--text-muted)]">Atrasti {filtered.length} no {GLOSSARY_ENTRIES.length} terminiem</p>
          {(query || moduleFilter !== 'all') &&
            <button type="button" className="font-semibold text-[var(--accent-primary)] hover:underline"
              onClick={() => { setQuery(''); setModuleFilter('all'); }}>Notīrīt filtrus</button>}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center wrap-anywhere text-sm text-[var(--text-muted)]">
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
                <p className="mt-2.5 text-sm text-[var(--text-muted)]">
                  <strong className="text-[var(--text-primary)]">Piemērs:</strong> {entry.example}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-xs">
                <span className="font-mono text-[var(--text-muted)]">{entry.moduleId}. modulis</span>
                <Link href={`/moduli/${getModuleById(entry.moduleId)!.slug}`} prefetch={false}
                  className="py-1 text-sm font-semibold text-[var(--accent-primary)] hover:underline">
                  Atvērt moduli →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
