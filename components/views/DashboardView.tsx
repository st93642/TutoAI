'use client';

import { useSyncExternalStore } from 'react';
import { createLocalStore } from '@/lib/local-store';
import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, BrainCircuit, ChartNoAxesCombined, CircleCheck,
  Cpu, GitFork, GraduationCap, Languages, LayoutGrid, List, Network, Route, Scale, Workflow,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { useProgress } from '@/context/ProgressContext';
import { nextLesson } from '@/lib/progress';

const listMode = createLocalStore('ai_pamati_list', false, (raw) => raw === 'true');

const topics = [
  { icon: BrainCircuit, color: 'violet', title: 'Ievads mākslīgajā intelektā', intro: 'Kas ir MI, kā tas radās un kur ar to sastopamies ikdienā?' },
  { icon: Route, color: 'blue', title: 'Meklēšanas algoritmi', intro: 'Kā dators atrod ceļu labirintā un izvēlas nākamo gājienu spēlē?' },
  { icon: Network, color: 'teal', title: 'Zinību reprezentācija', intro: 'Kā pārvērst faktus loģikas likumos un izdarīt secinājumus?' },
  { icon: ChartNoAxesCombined, color: 'orange', title: 'Varbūtības un Beijesa teorēma', intro: 'Kā jauni pierādījumi maina notikuma varbūtību?' },
  { icon: GitFork, color: 'pink', title: 'Neskaidrā loģika un lēmumu koki', intro: 'Kā dators saprot, ko nozīmē “nedaudz silts”, un pieņem lēmumu?' },
  { icon: Cpu, color: 'indigo', title: 'Mašīnmācīšanās pamati', intro: 'Kā modeļi no piemēriem iemācās atpazīt sakarības un prognozēt?' },
  { icon: Workflow, color: 'teal', title: 'Neironu tīkli un dziļā mācīšanās', intro: 'Kā savienoti neironi mācās no kļūdām un atpazīst attēlus?' },
  { icon: Languages, color: 'violet', title: 'Dabiskās valodas apstrāde', intro: 'Kā dators sadala tekstu daļās un salīdzina vārdu nozīmes?' },
  { icon: Scale, color: 'orange', title: 'MI ētika un pielietojumi', intro: 'Ko nozīmē taisnīgi lēmumi, privātums un atbildīga MI lietošana?' },
];

export function DashboardView() {
  const progress = useProgress();
  const { completedModules, totalModules, lastVisitedModule, miniQuizPassed } = progress;
  const { value: list } = useSyncExternalStore(listMode.subscribe, listMode.getSnapshot, listMode.getServerSnapshot);
  const nextId = nextLesson(progress);
  const finished = completedModules.length === totalModules;
  const started = lastVisitedModule !== null || completedModules.length > 0;
  const next = CURRICULUM_MODULES.find((lesson) => lesson.id === nextId)!;

  return (
    <div className="pb-10">
      <section className="course-hero">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-primary)]">
            <GraduationCap size={19} />
            {finished ? 'Kurss apgūts' : 'Kurss iesācējiem'}
          </div>
          <h1 className="mt-3 font-bold">Mākslīgā intelekta pamati</h1>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-[var(--hero-muted)] sm:text-[17px]">
            Iepazīstiet MI soli pa solim ar interaktīvām 2D un 3D laboratorijām, Python piemēriem un pašpārbaudēm.
          </p>
          <Link href={`/moduli/${next.slug}`} prefetch={false}
            className="primary-link mt-6">
            {finished ? 'Atkārtot kursu' : started ? `Turpināt ${nextId}. moduli` : 'Sākt mācīties'}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section aria-labelledby="topics">
        <div className="mt-8 mb-5 flex items-center justify-between gap-2">
          <h2 id="topics" className="flex items-center gap-3 text-xl font-bold tracking-tight sm:text-[23px]">
            Mācību moduļi
            <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-sm font-semibold text-[var(--text-muted)]">{totalModules}</span>
          </h2>
          <div className="flex gap-0.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1" role="group" aria-label="Moduļu izkārtojums">
            <button type="button" className="icon-button size-8" aria-pressed={!list} aria-label="Režģis" title="Režģis" onClick={() => listMode.update(() => false)}><LayoutGrid size={17} /></button>
            <button type="button" className="icon-button size-8" aria-pressed={list} aria-label="Saraksts" title="Saraksts" onClick={() => listMode.update(() => true)}><List size={19} /></button>
          </div>
        </div>

        <div className={list ? 'space-y-3' : 'module-grid'}>
          {CURRICULUM_MODULES.map((lesson) => {
            const done = completedModules.includes(lesson.id);
            const score = miniQuizPassed[lesson.id];
            const { icon: Icon, title, intro, color } = topics[lesson.id - 1];
            return (
              <Link key={lesson.id} href={`/moduli/${lesson.slug}`} prefetch={false}
                className={`module-card group ${list ? 'module-row' : ''}`}>
                <span className={`topic-icon topic-${color}`}><Icon size={24} strokeWidth={1.85} /></span>
                <span className="module-label">
                  {String(lesson.id).padStart(2, '0')}. modulis
                </span>
                <h3 className="module-title">{title}</h3>
                {!list && <p className="module-intro">{intro}</p>}
                <span className="module-arrow">
                  {done ? <><CircleCheck size={21} className="text-[var(--accent-secondary)]" /><span className="sr-only">Apgūts</span></> : <ArrowUpRight size={19} />}
                </span>
                {score && <span className="module-score">Pašpārbaude · {score.score}/{score.total}</span>}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
