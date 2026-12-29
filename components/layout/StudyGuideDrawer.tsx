'use client';

import { useState } from 'react';
import { BookOpenText, ChevronDown, FilePenLine, MessageCircleQuestion } from 'lucide-react';
import { Drawer } from './Drawer';
import { CURRICULUM_MODULES, getModuleById } from '@/data/curriculum';
import { GLOSSARY_MAP } from '@/data/glossary';
import { useProgress } from '@/context/ProgressContext';

interface StudyGuideDrawerProps {
  onClose: () => void;
  activeModuleId: number;
}

export function StudyGuideDrawer({ onClose, activeModuleId }: StudyGuideDrawerProps) {
  const [moduleId, setModuleId] = useState(activeModuleId);
  const lesson = getModuleById(moduleId)!;
  const { studyNotes, saveStudyNote, storageError } = useProgress();

  return (
    <Drawer title="Studiju ceļvedis" onClose={onClose}>
      <label className="relative mx-5 mt-4 mb-2">
        <select className="form-field appearance-none pr-10 font-semibold" aria-label="Ceļveža modulis" value={moduleId}
          onChange={(event) => setModuleId(Number(event.target.value))}>
          {CURRICULUM_MODULES.map((item) => <option key={item.id} value={item.id}>{item.id}. {item.shortTitle}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
      </label>
      <div key={moduleId} className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 pt-4 pb-8">
        <section>
          <h3 className="flex items-center gap-2 font-bold">
            <FilePenLine size={18} className="text-[var(--accent-primary)]" />
            Manas piezīmes
          </h3>
          <textarea aria-label="Manas piezīmes" value={studyNotes[moduleId] ?? ''}
            onChange={(e) => saveStudyNote(moduleId, e.target.value)}
            rows={4} placeholder="Pierakstiet atziņas un jautājumus…"
            className="form-field mt-3 block bg-[var(--bg-page)]" />
          <p role="status" className={`mt-2 text-sm ${storageError ? 'text-[var(--accent-error)]' : 'text-[var(--text-muted)]'}`}>
            {storageError ? 'Neizdevās saglabāt piezīmes. Nokopējiet tās pirms lapas pārlādes.' :
              studyNotes[moduleId] ? 'Saglabāts šajā pārlūkprogrammā' : 'Piezīmes automātiski saglabājas šajā pārlūkprogrammā.'}
          </p>
        </section>

        <section>
          <h3 className="flex items-center gap-2 font-bold">
            <MessageCircleQuestion size={19} className="text-[var(--accent-primary)]" /> Biežākie jautājumi
          </h3>
          <div className="mt-3 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)]">
            {lesson.offlineGuide.map((item) => (
              <details key={item.q} className="group p-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold">
                  {item.q}
                  <ChevronDown size={16} className="shrink-0 text-[var(--text-muted)] group-open:rotate-180" />
                </summary>
                <p className="mt-2 leading-relaxed text-[var(--text-muted)]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section>
          <h3 className="flex items-center gap-2 font-bold">
            <BookOpenText size={18} className="text-[var(--accent-primary)]" /> Galvenie termini
          </h3>
          <dl className="mt-1 divide-y divide-[var(--border-hairline)]">
            {lesson.glossaryIds.map((id) => {
              const entry = GLOSSARY_MAP[id];
              return (
                <div key={id} className="py-3">
                  <dt className="font-semibold">
                    {entry.lv} <span lang="en" className="ml-1 text-[var(--accent-primary)]">{entry.en}</span>
                  </dt>
                  <dd className="mt-1 text-[0.95rem] leading-relaxed text-[var(--text-muted)]">{entry.shortDef}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      </div>
    </Drawer>
  );
}
