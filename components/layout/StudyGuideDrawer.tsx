'use client';

import { FileText } from 'lucide-react';
import { Drawer } from './Drawer';
import { getModuleById } from '@/data/curriculum';
import { GLOSSARY_MAP } from '@/data/glossary';
import { useProgress } from '@/context/ProgressContext';

interface StudyGuideDrawerProps {
  onClose: () => void;
  activeModuleId: number;
}

export function StudyGuideDrawer({ onClose, activeModuleId }: StudyGuideDrawerProps) {
  const activeModule = getModuleById(activeModuleId) ?? getModuleById(1)!;
  const { studyNotes, saveStudyNote, storageError } = useProgress();

  return (
    <Drawer title="Studiju ceļvedis" onClose={onClose}>
      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <p className="text-sm font-semibold text-[var(--accent-primary)]">{activeModule.id}. modulis · {activeModule.shortTitle}</p>
        {/* Active module summary & Q&A */}
        <div>
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Biežākie jautājumi
          </h3>
          <div className="mt-3 space-y-3">
            {activeModule.offlineGuide.map((item) => (
              <div
                key={item.q}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5"
              >
                <p className="text-sm font-semibold text-[var(--text-primary)]">{item.q}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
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
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {entry.lv}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                      {entry.en}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">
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
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {storageError ? 'Neizdevās saglabāt piezīmes. Nokopējiet tās pirms lapas pārlādes.' : 'Piezīmes automātiski saglabājas jūsu pārlūkprogrammā.'}
          </p>
          <textarea
            aria-label="Manas piezīmes"
            value={studyNotes[activeModule.id] ?? ''}
            onChange={(e) => saveStudyNote(activeModule.id, e.target.value)}
            rows={5}
            placeholder="Pierakstiet galvenās atziņas, jautājumus vai savas piezīmes..."
            className="mt-2.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </div>
    </Drawer>
  );
}
