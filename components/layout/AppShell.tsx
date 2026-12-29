'use client';

import React, { useState } from 'react';
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  LayoutDashboard,
  Menu,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { useTheme, FontScale, ThemePreference } from '@/context/ThemeContext';
import { useProgress } from '@/context/ProgressContext';
import { StudyGuideDrawer } from '@/components/layout/StudyGuideDrawer';

export type AppView =
  | { type: 'dashboard' }
  | { type: 'module'; moduleId: number }
  | { type: 'glossary' };

interface AppShellProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  children: React.ReactNode;
}

export function AppShell({ view, onNavigate, children }: AppShellProps) {
  const {
    preference,
    setPreference,
    fontScale,
    setFontScale,
    reducedMotion,
    setReducedMotion,
  } = useTheme();
  const { completedModules, totalModules, progressPercent, lastVisitedModule } = useProgress();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const activeModuleId = view.type === 'module' ? view.moduleId : lastVisitedModule;

  const go = (next: AppView) => {
    onNavigate(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Progress mini-summary */}
      <div className="border-b border-[var(--border-hairline)] p-4">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium text-[var(--text-primary)]">Apgūtie moduļi</span>
          <span className="font-mono text-[var(--accent-primary)] tabular-nums">
            {completedModules.length}/{totalModules} ({progressPercent}%)
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Topic Navigation */}
      <nav aria-label="Satura navigācija" className="flex-1 space-y-1 overflow-y-auto p-3">
        <button
          type="button"
          onClick={() => go({ type: 'dashboard' })}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
            view.type === 'dashboard'
              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
              : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          <span className="truncate">Sākums</span>
        </button>

        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold text-[var(--text-muted)]">
          Mācību tēmas
        </div>

        {CURRICULUM_MODULES.map((mod) => {
          const active = view.type === 'module' && view.moduleId === mod.id;
          const done = completedModules.includes(mod.id);
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => go({ type: 'module', moduleId: mod.id })}
              className={`group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                active
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <span className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-[var(--accent-secondary)]" />
                ) : (
                  `${String(mod.id).padStart(2, '0')}.`
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium leading-snug">
                {mod.shortTitle}
              </span>
            </button>
          );
        })}

        <div className="pt-3 pb-1 px-3 text-[11px] font-semibold text-[var(--text-muted)]">
          Resursi
        </div>

        <button
          type="button"
          onClick={() => go({ type: 'glossary' })}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
            view.type === 'glossary'
              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
              : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <BookMarked className="h-4 w-4 shrink-0" />
          <span className="truncate">LV / EN Vārdnīca</span>
        </button>
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] no-print">
        <div className="flex h-15 items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand Title */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:hidden"
              aria-label="Atvērt navigāciju"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => go({ type: 'dashboard' })}
              className="font-display text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 sm:text-lg"
            >
              Mākslīgā intelekta pamati
            </button>
          </div>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-muted)]">
            <button
              type="button"
              onClick={() => go({ type: 'dashboard' })}
              className={`transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 ${
                view.type === 'dashboard' ? 'text-[var(--accent-primary)]' : ''
              }`}
            >
              Pārskats
            </button>
            <button
              type="button"
              onClick={() => go({ type: 'module', moduleId: activeModuleId })}
              className={`transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 ${
                view.type === 'module' ? 'text-[var(--accent-primary)]' : ''
              }`}
            >
              Moduļi
            </button>
            <button
              type="button"
              onClick={() => go({ type: 'glossary' })}
              className={`transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 ${
                view.type === 'glossary' ? 'text-[var(--accent-primary)]' : ''
              }`}
            >
              Vārdnīca
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Studiju ceļvedis</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Collapsible Curriculum Sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-all duration-200 lg:block no-print ${
            sidebarCollapsed ? 'w-0 overflow-hidden border-r-0' : 'w-72'
          }`}
        >
          <div className="sticky top-15 h-[calc(100vh-3.75rem)]">{sidebarContent}</div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden no-print">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 h-full w-72 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Workspace Reading Comfort Toolbar */}
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-2 sm:px-6 no-print">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((c) => !c)}
                  className="hidden items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:inline-flex"
                  title={sidebarCollapsed ? 'Rādīt satura rādītāju' : 'Paslēpt satura rādītāju'}
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                  <span>{sidebarCollapsed ? 'Satura rādītājs' : 'Sakļaut joslu'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Theme switcher */}
                <div
                  className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
                  role="group"
                  aria-label="Krāsu tēma"
                >
                  {(
                    [
                      { id: 'light', label: 'Gaišais', icon: Sun },
                      { id: 'dark', label: 'Tumšais', icon: Moon },
                      { id: 'system', label: 'Sistēma', icon: Monitor },
                    ] as { id: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[]
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPreference(id)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        preference === id
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                      title={label}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>

                {/* Font size switcher */}
                <div
                  className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
                  role="group"
                  aria-label="Teksta izmērs"
                >
                  {(
                    [
                      { id: 'sm', label: 'A-' },
                      { id: 'md', label: 'A' },
                      { id: 'lg', label: 'A+' },
                    ] as { id: FontScale; label: string }[]
                  ).map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFontScale(id)}
                      className={`rounded-md px-2 py-1 font-mono text-xs font-medium transition-colors ${
                        fontScale === id
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Reduced Motion toggle */}
                <button
                  type="button"
                  onClick={() => setReducedMotion(!reducedMotion)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    reducedMotion
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                  title="Samazināt 2D un 3D animācijas"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{reducedMotion ? 'Kustības apturētas' : 'Mierīgs režīms'}</span>
                </button>
              </div>
            </div>
          </div>

          <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">{children}</main>
        </div>
      </div>

      <StudyGuideDrawer
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        activeModuleId={activeModuleId}
      />
    </div>
  );
}
