'use client';

import { useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  BookOpen, BookOpenText, Check, ChevronRight, LayoutGrid, Menu, Moon,
  PanelLeftClose, PanelLeftOpen, Settings2, Sun,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { useTheme } from '@/context/ThemeContext';
import { useProgress } from '@/context/ProgressContext';
import { StudyGuideDrawer } from './StudyGuideDrawer';
import { SettingsDrawer } from './SettingsDrawer';
import { Drawer } from './Drawer';

function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 font-display text-[23px] font-bold tracking-[-0.045em]" aria-label="TutoAI — sākums">
      <svg width="35" height="35" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M2 28 20 18 38 28 20 38Z" fill="#5842E5" />
        <path d="M2 20 20 10 38 20 20 30Z" fill="#9381FF" stroke="var(--bg-surface)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M2 12 20 2 38 12 20 22Z" fill="#654DF8" stroke="var(--bg-surface)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M20 6 22 10 27 12 22 14 20 18 18 14 13 12 18 10Z" fill="white" />
      </svg>
      <span>Tuto<span className="text-[var(--accent-primary)]">AI</span></span>
    </Link>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { completedModules, totalModules, progressPercent } = useProgress();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav aria-label="Kursa navigācija" className="flex-1 overflow-y-auto px-4 py-6">
        {[
          { href: '/', icon: LayoutGrid, label: 'Pārskats' },
          { href: '/vardnica', icon: BookOpenText, label: 'Vārdnīca' },
        ].map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onNavigate={onNavigate} aria-current={pathname === href ? 'page' : undefined}
            className="nav-item mb-1">
            <Icon size={19} />{label}
          </Link>
        ))}

        <div className="mt-5 mb-2 border-t border-[var(--border-hairline)] px-3 pt-6 text-xs font-semibold tracking-normal text-[var(--text-muted)]">
          Kursa moduļi
        </div>
        {CURRICULUM_MODULES.map((lesson) => {
          const href = `/moduli/${lesson.slug}`;
          const done = completedModules.includes(lesson.id);
          return (
            <Link key={lesson.id} href={href} prefetch={false} onNavigate={onNavigate}
              aria-current={pathname === href ? 'page' : undefined} className="nav-item">
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums ${
                done ? 'bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]' :
                pathname === href ? 'bg-[var(--accent-primary)] text-[var(--on-accent-primary)]' :
                'border border-[var(--border-hairline)] text-[var(--text-muted)]'
              }`}>
                {done ? <><Check size={15} strokeWidth={2.5} /><span className="sr-only">{lesson.id}. modulis apgūts</span></> : lesson.id}
              </span>
              {lesson.shortTitle}
            </Link>
          );
        })}
      </nav>

      <div className="mx-6 border-t border-[var(--border-hairline)] py-6">
        <div className="flex items-center justify-between text-sm font-semibold">
          Kursa progress
          <span className="text-[var(--accent-primary)] tabular-nums">{progressPercent}%</span>
        </div>
        <div role="progressbar" aria-label="Kursa progress" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div className="h-full rounded-full bg-[var(--accent-primary)] transition-[width]" style={{ width: `${progressPercent}%` }} />
        </div>
        <p className="mt-2 text-sm text-[var(--text-muted)]">Apgūti {completedModules.length} no {totalModules} moduļiem</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { resolvedTheme, setPreference } = useTheme();
  const { lastVisitedModule, storageError } = useProgress();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState<'navigation' | 'guide' | 'settings' | null>(null);
  const close = () => setDrawer(null);
  const pathname = usePathname();
  const active = CURRICULUM_MODULES.find((lesson) => pathname === `/moduli/${lesson.slug}`);
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="flex min-h-dvh">
      <a href="#saturs" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-[var(--bg-surface)] focus:p-4">Pāriet uz saturu</a>
      {!collapsed && (
        <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:flex no-print">
          <div className="flex h-[var(--bar-height)] shrink-0 items-center border-b border-[var(--border-hairline)] px-6"><Brand /></div>
          <Sidebar />
        </aside>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[var(--bar-height)] items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 sm:px-6 lg:px-8 no-print">
          <button type="button" className="icon-button lg:hidden" aria-label="Atvērt navigāciju" aria-haspopup="dialog" onClick={() => setDrawer('navigation')}>
            <Menu size={21} aria-hidden="true" />
          </button>
          <div className={collapsed ? 'flex' : 'flex lg:hidden'}><Brand /></div>
          <button type="button" onClick={() => setCollapsed(!collapsed)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Rādīt satura rādītāju' : 'Sakļaut joslu'}
            title={collapsed ? 'Rādīt satura rādītāju' : 'Sakļaut joslu'}
            className="icon-button hidden lg:inline-flex">
            {collapsed ? <PanelLeftOpen size={19} aria-hidden="true" /> : <PanelLeftClose size={19} aria-hidden="true" />}
          </button>
          <div className="ml-1 hidden min-w-0 items-center gap-2 border-l border-[var(--border-hairline)] pl-5 text-[15px] font-semibold lg:flex">
            {active ? <>
              <Link href="/" className="text-[var(--text-muted)] hover:text-[var(--accent-primary)]">Pārskats</Link>
              <ChevronRight className="shrink-0 text-[var(--text-muted)]" size={15} aria-hidden="true" />
              <span className="truncate">{active.id}. modulis</span>
            </> : pathname === '/vardnica' ? 'Vārdnīca' : 'Kursa pārskats'}
          </div>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5">
            <button type="button" className="icon-button" aria-label={isDark ? 'Gaišā tēma' : 'Tumšā tēma'} title={isDark ? 'Gaišā tēma' : 'Tumšā tēma'}
              onClick={() => setPreference(isDark ? 'light' : 'dark')}>
              {isDark ? <Sun size={20} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
            </button>
            <button type="button" className="icon-button" aria-label="Iestatījumi" aria-haspopup="dialog" title="Iestatījumi" onClick={() => setDrawer('settings')}>
              <Settings2 size={20} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Studiju ceļvedis" aria-haspopup="dialog" onClick={() => setDrawer('guide')}
              className="ml-1 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary-soft)] px-2.5 text-sm font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 sm:ml-3 sm:px-4">
              <BookOpen size={18} aria-hidden="true" /><span className="hidden sm:inline">Studiju ceļvedis</span>
            </button>
          </div>
        </header>

        <main id="saturs" tabIndex={-1} className="mx-auto max-w-[1240px] px-4 py-5 outline-none sm:px-7 sm:py-8 xl:px-10">
          {storageError && <p role="alert" className="mb-5 rounded-xl bg-[var(--accent-error-soft)] p-4 text-[var(--accent-error)]">
            Neizdevās saglabāt izmaiņas pārlūkprogrammā. Pirms lapas pārlādes nokopējiet piezīmes.
          </p>}
          {children}
        </main>
      </div>

      {drawer === 'navigation' && <Drawer title="Navigācija" left onClose={close}><Sidebar onNavigate={close} /></Drawer>}
      {drawer === 'guide' && <StudyGuideDrawer onClose={close} activeModuleId={active?.id ?? lastVisitedModule ?? 1} />}
      {drawer === 'settings' && <SettingsDrawer onClose={close} />}
    </div>
  );
}
