'use client';

import React, { useEffect } from 'react';
import { BookOpen, FileText, X } from 'lucide-react';
import { getModuleById } from '@/data/curriculum';
import { GLOSSARY_MAP } from '@/data/glossary';
import { useProgress } from '@/context/ProgressContext';

interface StudyGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  activeModuleId: number;
}

export function StudyGuideDrawer({ open, onClose, activeModuleId }: StudyGuideDrawerProps) {
  const activeModule = getModuleById(activeModuleId) ?? getModuleById(1)!;
  const { studyNotes, saveStudyNote } = useProgress();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        className="fixed inset-0 bg-black/35 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Studiju ceļvedis"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Studiju ceļvedis
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {activeModule.id}. modulis · Darbojas pilnībā bezsaistē
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            aria-label="Aizvērt studiju ceļvedi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Active module summary & Q&A */}
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Biežākie jautājumi: {activeModule.shortTitle}
            </h3>
            <div className="mt-3 space-y-3">
              {activeModule.offlineGuide.map((item) => (
                <div
                  key={item.q}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5"
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{item.q}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Key LV/EN Terms for this module */}
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              Galvenie termini (LV / EN)
            </h3>
            <div className="mt-2.5 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)]">
              {activeModule.glossaryIds.map((gid) => {
                const entry = GLOSSARY_MAP[gid];
                if (!entry) return null;
                return (
                  <div key={gid} className="p-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {entry.lv}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                        {entry.en}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {entry.shortDef}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personal module notes saved locally */}
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--accent-secondary)]" />
              <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Manas piezīmes ({activeModule.id}. modulis)
              </h3>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Piezīmes automātiski saglabājas jūsu pārlūkprogrammā.
            </p>
            <textarea
              value={studyNotes[activeModule.id] ?? ''}
              onChange={(e) => saveStudyNote(activeModule.id, e.target.value)}
              rows={5}
              placeholder="Pierakstiet galvenās atziņas, jautājumus vai savas piezīmes..."
              className="mt-2.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
