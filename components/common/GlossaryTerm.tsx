'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { GLOSSARY_MAP } from '@/data/glossary';

interface GlossaryTermProps {
  id: string;
  children?: React.ReactNode;
}

export function GlossaryTerm({ id, children }: GlossaryTermProps) {
  const entry = GLOSSARY_MAP[id];
  const [open, setOpen] = useState<'hover' | 'selected' | null>(null);
  const containerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();

  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      const tooltip = tooltipRef.current;
      const anchor = containerRef.current?.getBoundingClientRect();
      if (!tooltip || !anchor) return;

      const topInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (anchor.bottom <= topInset || anchor.top >= window.innerHeight) {
        setOpen(null);
        return;
      }

      const centered = anchor.left + (anchor.width - tooltip.offsetWidth) / 2;
      const left = Math.max(12, Math.min(centered, document.documentElement.clientWidth - tooltip.offsetWidth - 12));
      const above = anchor.top - topInset;
      const below = window.innerHeight - anchor.bottom - 8;
      const showAbove = above >= tooltip.scrollHeight + 2 || above >= below;
      tooltip.style.maxHeight = `${showAbove ? above : below}px`;
      tooltip.style.left = `${left - anchor.left}px`;
      tooltip.style.bottom = showAbove ? '100%' : 'auto';
      tooltip.style.top = showAbove ? 'auto' : '100%';
    };
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, { passive: true });
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (!entry) {
    return <span>{children}</span>;
  }

  return (
    <span
      ref={containerRef}
      className="relative inline-block max-w-full"
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpen('hover'); }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setOpen(null); }}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => prev === 'selected' ? null : 'selected')}
        onBlur={() => setOpen(null)}
        aria-describedby={open ? tooltipId : undefined}
        className="cursor-help py-1 text-left font-medium wrap-anywhere underline decoration-[var(--accent-primary)] decoration-dotted underline-offset-4 transition-colors hover:text-[var(--accent-primary)]"
        aria-expanded={!!open}
      >
        {children ?? entry.lv}
      </button>

      {open && (
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          className="absolute z-20 w-80 max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-left shadow-lg"
        >
          <span className="block font-display text-sm font-semibold text-[var(--text-primary)]">
            {entry.lv}
          </span>
          <span lang="en" className="mt-0.5 block text-sm text-[var(--accent-primary)]">
            {entry.en}
          </span>
          <span className="mt-2 block text-sm leading-relaxed text-[var(--text-muted)]">
            {entry.shortDef}
          </span>
          <span className="mt-2 block border-t border-[var(--border-hairline)] pt-2 text-sm leading-snug text-[var(--text-muted)]">
            <strong className="font-semibold text-[var(--text-primary)]">Piemērs:</strong>{' '}
            {entry.example}
          </span>
        </span>
      )}
    </span>
  );
}
