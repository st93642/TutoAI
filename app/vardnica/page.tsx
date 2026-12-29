import { Suspense } from 'react';
import { FilteredGlossary, GlossaryView } from '@/components/views/GlossaryView';

export const metadata = { title: 'Terminu vārdnīca · TutoAI' };

export default function GlossaryPage() {
  return (
    <Suspense fallback={<GlossaryView />}>
      <FilteredGlossary />
    </Suspense>
  );
}
