import type { Metadata } from 'next';
import { connection } from 'next/server';
import { JetBrains_Mono, Plus_Jakarta_Sans, Source_Sans_3 } from 'next/font/google';
import './globals.css';
import { coursePreview, previewImages, webOrigin } from '@/lib/social-preview';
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
  await connection();
  const configured = webOrigin(process.env.APP_URL);
  return {
    ...getCourseMetadata(),
    ...(configured ? { metadataBase: configured } : {}),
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

function getCourseMetadata(): Metadata {
  return {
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
      images: previewImages(),
      title: 'Mākslīgā intelekta pamati — Interaktīvs mācību ceļvedis',
      description:
        'Interaktīva mācību vide iesācējiem ar 9 moduļiem, 2D un 3D laboratorijām un LV/EN terminu vārdnīcu.',
      siteName: 'TutoAI',
      locale: 'lv_LV',
      type: 'website',
    },
    twitter: {
      images: previewImages(),
      card: 'summary_large_image',
      title: 'Mākslīgā intelekta pamati · TutoAI',
      description:
        'Interaktīvs mācību ceļvedis mākslīgā intelekta pamatos ar 2D un 3D vizualizācijām.',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return (
    <html
      lang="lv"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${sourceSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {!webOrigin(process.env.APP_URL) && (
          <>
            <meta property="og:image" content={coursePreview.url} />
            <meta property="og:image:width" content={String(coursePreview.width)} />
            <meta property="og:image:height" content={String(coursePreview.height)} />
            <meta property="og:image:alt" content={coursePreview.alt} />
            <meta name="twitter:image" content={coursePreview.url} />
          </>
        )}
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
