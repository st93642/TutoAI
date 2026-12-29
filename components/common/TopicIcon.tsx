import {
  BrainCircuit, ChartNoAxesCombined, Cpu, GitFork, Languages, Network, Route, Scale, Workflow,
} from 'lucide-react';

const topics = [
  { icon: BrainCircuit, color: 'violet' },
  { icon: Route, color: 'blue' },
  { icon: Network, color: 'teal' },
  { icon: ChartNoAxesCombined, color: 'orange' },
  { icon: GitFork, color: 'pink' },
  { icon: Cpu, color: 'indigo' },
  { icon: Workflow, color: 'teal' },
  { icon: Languages, color: 'violet' },
  { icon: Scale, color: 'orange' },
];

export function TopicIcon({ moduleId }: { moduleId: number }) {
  const { icon: Icon, color } = topics[moduleId - 1];
  return <span aria-hidden="true" className={`topic-icon topic-${color}`}><Icon size={24} strokeWidth={1.85} /></span>;
}
