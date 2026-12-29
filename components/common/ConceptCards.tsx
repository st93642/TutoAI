import React from 'react';
import { Activity, BookOpen, Box, Brain, ChartNoAxesCombined, CircleHelp, Compass, GitBranch, Layers, Lightbulb, Network, Scale, Search, ShieldCheck, SlidersHorizontal, Sparkles, Target, Workflow } from 'lucide-react';
import { CONCEPT_CARDS } from '@/data/concept-cards';

const icons = [
  [Workflow, Sparkles, Target], [Search, Compass, GitBranch], [BookOpen, Workflow, Layers],
  [ChartNoAxesCombined, Scale, Network], [SlidersHorizontal, Activity, GitBranch],
  [Layers, Activity, Target], [Box, Network, Brain], [Layers, Compass, CircleHelp],
  [Scale, ShieldCheck, Lightbulb],
];

export function ConceptCards({ moduleId }: { moduleId: number }) {
  const cards = CONCEPT_CARDS[moduleId] ?? [];
  return <section className="space-y-3">
    <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">Jēdzieni un piemēri</h2>
    <div className="grid gap-3 md:grid-cols-3">
      {cards.map((card, index) => {
        const Icon = icons[moduleId - 1]?.[index] ?? BookOpen;
        return <article key={card.title} className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <span className="inline-flex rounded-lg bg-[var(--accent-primary-soft)] p-2 text-[var(--accent-primary)]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">{card.title}</h3>
          <p className="flex-1 text-[0.96rem] leading-relaxed text-[var(--text-muted)]">{card.detail}</p>
          <p className="w-full border-t border-[var(--border-hairline)] pt-3 text-sm leading-relaxed text-[var(--text-primary)]">
            <strong>Piemērs</strong> · {card.example}
          </p>
        </article>;
      })}
    </div>
  </section>;
}
