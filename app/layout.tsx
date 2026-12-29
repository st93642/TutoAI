import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Source_Sans_3 } from 'next/font/google';
import './globals.css';
import { themeInitScript } from '@/lib/theme-init';
import { AppShell } from '@/components/layout/AppShell';
import { ThemeProvider } from '@/context/ThemeContext';
import { ProgressProvider } from '@/context/ProgressContext';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const sourceSans = Source_Sans_3({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Mākslīgā intelekta pamati — Interaktīvs mācību ceļvedis',
  description:
    'Interaktīvs mācību ceļvedis mākslīgā intelekta pamatos ar 2D laboratorijām, 3D vizualizācijām un LV/EN terminu vārdnīcu.',
  openGraph: {
    title: 'Mākslīgā intelekta pamati — Interaktīvs mācību ceļvedis',
    description:
      'Interaktīva mācību vide iesācējiem ar 9 moduļiem, 2D un 3D laboratorijām un LV/EN terminu vārdnīcu.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mākslīgā intelekta pamati',
    description:
      'Interaktīvs mācību ceļvedis mākslīgā intelekta pamatos ar 2D un 3D vizualizācijām.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="lv"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${sourceSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body suppressHydrationWarning className="min-h-screen antialiased">
        <ThemeProvider>
          <ProgressProvider>
            <AppShell>{children}</AppShell>
          </ProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
