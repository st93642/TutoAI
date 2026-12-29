'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, BookOpenText, ChevronDown, Search, SearchX, X } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '@/data/glossary';
import { CURRICULUM_MODULES, getModuleById } from '@/data/curriculum';

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function FilteredGlossary() {
  const params = useSearchParams();
  const moduleId = getModuleById(Number(params.get('modulis')))?.id;
  return <GlossaryView query={params.get('q') ?? ''} moduleId={moduleId} />;
}

export function GlossaryView({ query = '', moduleId }: { query?: string; moduleId?: number }) {
  const input = useRef<HTMLInputElement>(null);

  // The URL is the source of truth. Let the browser handle typing and caret position.
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = query;
  }, [query]);

  function filter(text: string, id?: number) {
    // Keep Back and shared links useful without adding a history entry for each letter.
    const url = new URL(window.location.href);
    if (text) url.searchParams.set('q', text);
    else url.searchParams.delete('q');
    if (id) url.searchParams.set('modulis', String(id));
    else url.searchParams.delete('modulis');
    window.history.replaceState(null, '', url.href);
  }

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (moduleId && entry.moduleId !== moduleId) return false;
      return !q || [entry.lv, entry.en, entry.shortDef, entry.example].some((text) => normalize(text).includes(q));
    });
  }, [query, moduleId]);

  return (
    <div className="mx-auto max-w-5xl pb-12">
      <header className="mb-6 flex items-start gap-4">
        <span className="mt-1 hidden size-12 shrink-0 place-items-center rounded-2xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] sm:grid">
          <BookOpenText size={24} />
        </span>
        <div>
          <h1 className="text-[1.7rem] leading-tight font-bold tracking-tight sm:text-3xl">MI terminu vārdnīca</h1>
          <p className="mt-2 text-base text-[var(--text-muted)]">Kursa termini latviešu un angļu valodā ar skaidrojumiem un piemēriem.</p>
        </div>
      </header>

      <div role="search" aria-label="Terminu vārdnīca" className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
          <input ref={input} type="search" defaultValue={query} onChange={(e) => filter(e.target.value, moduleId)}
            placeholder="Meklēt latviski vai angliski" aria-label="Meklēt terminu"
            className="form-field pl-11" />
        </div>
        <label className="relative min-w-0">
          <select aria-label="Filtrēt pēc moduļa" value={moduleId ?? 'all'}
            onChange={(event) => filter(query, Number(event.target.value) || undefined)}
            className="form-field appearance-none pr-12">
            <option value="all">Visi moduļi</option>
            {CURRICULUM_MODULES.map((m) => <option key={m.id} value={m.id}>{m.id}. {m.shortTitle}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
        </label>
      </div>
      <div className="my-3 flex min-h-9 flex-wrap items-center justify-between gap-x-2 text-sm">
        <p role="status" className="text-[var(--text-muted)]">Termini · {filtered.length} no {GLOSSARY_ENTRIES.length}</p>
        {(query || moduleId) &&
          <button type="button" className="inline-flex items-center gap-1 py-2 font-semibold text-[var(--accent-primary)] hover:underline"
            onClick={() => { filter(''); if (input.current) { input.current.value = ''; input.current.focus(); } }}><X size={15} />Notīrīt filtrus</button>}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-12 text-center">
          <SearchX size={28} className="mx-auto mb-4 text-[var(--text-muted)]" />
          <p className="font-display font-bold">Nav atrasts neviens termins</p>
          <p className="mt-2 text-[var(--text-muted)]">Pārbaudiet rakstību vai izmēģiniet īsāku vārdu.</p>
          {moduleId && <button type="button" className="mt-4 font-semibold text-[var(--accent-primary)] hover:underline"
            onClick={() => filter(query)}>Meklēt visos moduļos</button>}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((entry) => {
            const lesson = getModuleById(entry.moduleId)!;
            return (
              <article key={entry.id} className="flex min-w-0 flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
                <h2 className="text-lg font-bold tracking-tight">{entry.lv}</h2>
                <p lang="en" className="mt-0.5 text-[0.95rem] font-semibold text-[var(--accent-primary)]">{entry.en}</p>
                <p className="mt-3 text-base leading-relaxed">{entry.shortDef}</p>
                <p className="mt-3 mb-5 flex-1 text-[0.95rem] leading-relaxed text-[var(--text-muted)]">
                  <strong className="font-semibold">Piemērs</strong> · {entry.example}
                </p>
                <Link href={`/moduli/${lesson.slug}`} prefetch={false}
                  className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-[0.94rem] font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)]">
                  <span><span className="sr-only">Atvērt </span>{lesson.id}. modulis · {lesson.shortTitle}</span>
                  <ArrowRight size={17} className="shrink-0 text-[var(--accent-primary)]" />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
