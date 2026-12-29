import { coursePreview } from '@/lib/social-preview';
import { Suspense } from 'react';
import { FilteredGlossary, GlossaryView } from '@/components/views/GlossaryView';

export const metadata = {
  title: 'Terminu vārdnīca',
  description:
    'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem un saitēm uz attiecīgajiem kursa moduļiem.',
  openGraph: {
    siteName: 'TutoAI',
    locale: 'lv_LV',
    images: [coursePreview],
    title: 'Terminu vārdnīca · TutoAI',
    description:
      'Latviešu un angļu mākslīgā intelekta terminu vārdnīca ar skaidrojumiem un saitēm uz kursa moduļiem.',
    type: 'website',
  },
  twitter: {
    images: [coursePreview],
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
