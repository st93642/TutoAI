import type { Metadata } from 'next';
import { connection } from 'next/server';
import { previewImages, siteUrl } from '@/lib/social-preview';
import { BookOpenText } from 'lucide-react';
import { Suspense } from 'react';
import { GLOSSARY_ENTRIES } from '@/data/glossary';
import { FilteredGlossary } from '@/components/views/GlossaryView';

function getGlossaryMetadata(): Metadata {
  return {
    title: 'Terminu vārdnīca',
    description:
      'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem un saitēm uz attiecīgajiem kursa moduļiem.',
    openGraph: {
      siteName: 'TutoAI',
      locale: 'lv_LV',
      images: previewImages(),
      title: 'Terminu vārdnīca · TutoAI',
      description:
        'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem un saitēm uz kursa moduļiem.',
      type: 'website',
    },
    twitter: {
      images: previewImages(),
      card: 'summary_large_image',
      title: 'Terminu vārdnīca · TutoAI',
      description:
        'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem.',
    },
  };
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const metadata = getGlossaryMetadata();
  metadata.alternates = { canonical: siteUrl('/vardnica') };
  return metadata;
}

export default function GlossaryPage() {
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

      <Suspense
        fallback={
          <div>
            <p role="status" className="mb-3 text-[var(--text-muted)]">Termini · {GLOSSARY_ENTRIES.length}</p>
            <dl className="grid gap-4 md:grid-cols-2">
              {GLOSSARY_ENTRIES.map((entry) => (
                <div key={entry.id} className="min-w-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
                  <dt className="font-bold">{entry.lv}</dt>
                  <dd className="mt-1 text-[var(--text-muted)]">{entry.shortDef}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      >
        <FilteredGlossary />
      </Suspense>
    </div>
  );
}
