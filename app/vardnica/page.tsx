import { Suspense } from 'react';
import { FilteredGlossary, GlossaryView } from '@/components/views/GlossaryView';

export const metadata = {
  title: 'Terminu vārdnīca',
  description:
    'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem un saitēm uz attiecīgajiem kursa moduļiem.',
  openGraph: {
    title: 'Terminu vārdnīca · TutoAI',
    description:
      'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem un saitēm uz kursa moduļiem.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terminu vārdnīca · TutoAI',
    description:
      'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem.',
  },
};

export default function GlossaryPage() {
  return (
    <Suspense fallback={<GlossaryView />}>
      <FilteredGlossary />
    </Suspense>
  );
}
