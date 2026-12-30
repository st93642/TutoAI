'use client';

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Box, ClipboardCheck, Code2, SlidersHorizontal } from 'lucide-react';

const sections = [
  { id: 'intro', icon: BookOpen, title: 'Ievads', short: 'Ievads' },
  { id: 'lab', icon: SlidersHorizontal, title: '2D laboratorija', short: '2D' },
  { id: 'scene', icon: Box, title: '3D skats', short: '3D' },
  { id: 'code', icon: Code2, title: 'Matemātika un Python', short: 'Kods' },
  { id: 'practice-quiz', icon: ClipboardCheck, title: 'Pašpārbaude', short: 'Tests' },
];

export function LessonNavigation({ openCode }: { openCode: () => void }) {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState('intro');

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)!);
    const update = () => {
      // Measure the sticky offsets after zoom, font size or orientation changes.
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 10;
      let active = targets[0];
      for (const section of targets) {
        if (section.getBoundingClientRect().top <= offset) active = section;
      }
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setCurrent(atEnd ? 'practice-quiz' : active.id);
    };

    const resize = new ResizeObserver(update);
    resize.observe(nav.current!);
    resize.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <nav ref={nav} className="lesson-nav no-print" aria-label="Moduļa sadaļas">
      {sections.map(({ id, icon: Icon, title, short }) => (
        <a key={id} href={`#${id}`} aria-label={title.includes(short) ? title : `${short}, ${title}`} aria-current={current === id ? 'location' : undefined}
          onClick={id === 'code' ? openCode : undefined}>
          <Icon size={17} aria-hidden="true" />
          <span className="hidden sm:inline">{title}</span>
          <span className="sm:hidden">{short}</span>
        </a>
      ))}
    </nav>
  );
}
