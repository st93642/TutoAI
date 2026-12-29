import Link from 'next/link';
import { ArrowLeft, BookMarked, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-16">
      <div className="section-card p-6 sm:p-10">
        <div className="flex items-center gap-3 text-[var(--accent-primary)]">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-primary-soft)]">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums">404</span>
        </div>

        <h1 className="mt-5 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          Lapa netika atrasta
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">
          Meklētais modulis vai adrese šajā kursā neeksistē. Atgriezieties kursa pārskatā vai
          pārlūkojiet terminu vārdnīcu.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--on-accent-primary)] transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Atgriezties kursa pārskatā</span>
          </Link>
          <Link
            href="/vardnica"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <BookMarked className="h-4 w-4" aria-hidden="true" />
            <span>Atvērt vārdnīcu</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
