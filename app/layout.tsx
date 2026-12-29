import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { JetBrains_Mono, Plus_Jakarta_Sans, Source_Sans_3 } from 'next/font/google';
import './globals.css';
import { coursePreview, webOrigin } from '@/lib/social-preview';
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

// AI Studio may supply APP_URL at startup, after the build has finished.
export async function generateMetadata(): Promise<Metadata> {
  const configured = webOrigin(process.env.APP_URL);
  if (configured) return { ...courseMetadata, metadataBase: configured };

  const request = await headers();
  const host = request.get('host');
  const protocol = request.get('x-forwarded-proto') === 'http' ? 'http' : 'https';
  return {
    ...courseMetadata,
    metadataBase: host ? webOrigin(`${protocol}://${host}`) : undefined,
  };
}

const COURSE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'Mākslīgā intelekta pamati (TutoAI)',
  description:
    'Interaktīvs 9 moduļu mācību ceļvedis mākslīgā intelekta pamatos latviešu valodā ar 2D laboratorijām, 3D vizualizācijām, paškontroles testiem un LV/EN terminu vārdnīcu.',
  inLanguage: 'lv',
  educationalLevel: 'Beginner',
  provider: {
    '@type': 'Organization',
    name: 'TutoAI',
  },
};

const courseMetadata: Metadata = {
  icons: { icon: '/favicon.ico' },
  title: {
    default: 'Mākslīgā intelekta pamati — Interaktīvs mācību ceļvedis',
    template: '%s · TutoAI',
  },
  description:
    'Interaktīvs mācību ceļvedis mākslīgā intelekta pamatos ar 9 moduļiem, 2D laboratorijām, 3D vizualizācijām un LV/EN terminu vārdnīcu.',
  keywords: [
    'mākslīgais intelekts',
    'mašīnmācīšanās',
    'neironu tīkli',
    'MI pamati',
    'interaktīvs kurss',
    'TutoAI',
  ],
  openGraph: {
    images: [coursePreview],
    title: 'Mākslīgā intelekta pamati — Interaktīvs mācību ceļvedis',
    description:
      'Interaktīva mācību vide iesācējiem ar 9 moduļiem, 2D un 3D laboratorijām un LV/EN terminu vārdnīcu.',
    siteName: 'TutoAI',
    locale: 'lv_LV',
    type: 'website',
  },
  twitter: {
    images: [coursePreview],
    card: 'summary_large_image',
    title: 'Mākslīgā intelekta pamati · TutoAI',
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(COURSE_JSON_LD) }}
        />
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
