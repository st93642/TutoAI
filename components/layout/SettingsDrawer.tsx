'use client';

import { useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useProgress } from '@/context/ProgressContext';
import { Drawer } from './Drawer';

export function SettingsDrawer({ onClose }: { onClose: () => void }) {
  const { preference, setPreference, fontScale, setFontScale, reducedMotion, setReducedMotion } = useTheme();
  const { resetAllProgress, completedModules, studyNotes, miniQuizPassed, lastVisitedModule, storageError } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const hasProgress = lastVisitedModule !== null || completedModules.length > 0 ||
    Object.keys(studyNotes).length > 0 || Object.keys(miniQuizPassed).length > 0;

  return (
    <Drawer title="Iestatījumi" onClose={onClose}>
      <div className="space-y-7 overflow-y-auto p-5">
        <fieldset>
          <legend className="mb-3 font-semibold">Krāsu tēma</legend>
          <div className="grid grid-cols-3 gap-2">
            {([
              ['light', 'Gaiša', Sun],
              ['dark', 'Tumša', Moon],
              ['system', 'Sistēmas', Monitor],
            ] as const).map(([id, label, Icon]) => (
              <button key={id} type="button" aria-pressed={preference === id} onClick={() => setPreference(id)} className="setting-option">
                <Icon size={18} />{label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-3 font-semibold">Teksta izmērs</legend>
          <div className="grid grid-cols-3 gap-2">
            {([['sm', 'Mazs'], ['md', 'Vidējs'], ['lg', 'Liels']] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={fontScale === id} onClick={() => setFontScale(id)} className="setting-option">
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="flex cursor-pointer items-center justify-between gap-3 font-semibold">
          Samazināt animācijas
          <input type="checkbox" className="size-5 accent-[var(--accent-primary)]" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
        </label>
        <section className="border-t border-[var(--border-hairline)] pt-6">
          <h3 className="font-semibold">Mācību dati</h3>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {storageError ? 'Neizdevās saglabāt izmaiņas pārlūkprogrammā.' : 'Progress, pašpārbaužu rezultāti un piezīmes saglabājas tikai šajā pārlūkprogrammā.'}
          </p>
          {hasProgress && (confirm ? (
            <div className="mt-4 rounded-xl bg-[var(--accent-error-soft)] p-4">
              <p role="alert" className="text-sm">Vai dzēst visu moduļu progresu, rezultātus un piezīmes? Šo darbību nevar atsaukt.</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" className="min-h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]" onClick={() => setConfirm(false)}>Atcelt</button>
                <button type="button" className="min-h-10 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800" onClick={() => { resetAllProgress(); setConfirm(false); }}>Dzēst visu</button>
              </div>
            </div>
          ) : (
            <button type="button" className="mt-4 text-sm font-semibold text-[var(--accent-error)] hover:underline" onClick={() => setConfirm(true)}>
              Atiestatīt progresu un piezīmes
            </button>
          ))}
        </section>
      </div>
    </Drawer>
  );
}
