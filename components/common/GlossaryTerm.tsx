'use client';

import React, { useEffect, useRef, useState } from 'react';
import { GLOSSARY_MAP } from '@/data/glossary';

interface GlossaryTermProps {
  id: string;
  children?: React.ReactNode;
}

export function GlossaryTerm({ id, children }: GlossaryTermProps) {
  const entry = GLOSSARY_MAP[id];
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (!entry) {
    return <span>{children}</span>;
  }

  return (
    <span
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onFocus={() => setOpen(true)}
        className="inline cursor-help border-b border-dotted border-[var(--accent-primary)] font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
        aria-expanded={open}
      >
        {children ?? entry.lv}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-40 mb-2 w-72 -translate-x-1/2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-left shadow-lg"
        >
          <span className="block font-display text-sm font-semibold text-[var(--text-primary)]">
            {entry.lv}
          </span>
          <span className="mt-0.5 block font-mono text-xs text-[var(--accent-primary)]">
            {entry.en}
          </span>
          <span className="mt-2 block text-xs leading-relaxed text-[var(--text-muted)]">
            {entry.shortDef}
          </span>
          <span className="mt-2 block border-t border-[var(--border-hairline)] pt-2 text-[11px] leading-snug text-[var(--text-muted)]">
            <strong className="font-semibold text-[var(--text-primary)]">Piemērs:</strong>{' '}
            {entry.example}
          </span>
        </span>
      )}
    </span>
  );
}
