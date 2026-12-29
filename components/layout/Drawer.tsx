'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface DrawerProps {
  title: string;
  onClose: () => void;
  left?: boolean;
  children: ReactNode;
}

export function Drawer({ title, onClose, left, children }: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-[var(--text-primary)] backdrop:bg-slate-950/40 no-print"
    >
      <div className={`flex h-full flex-col bg-[var(--bg-surface)] shadow-xl ${left ? 'w-[min(90%,20rem)]' : 'ml-auto w-full max-w-md'}`}>
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <button type="button" className="icon-button" aria-label="Aizvērt" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
