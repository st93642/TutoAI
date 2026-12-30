export function webOrigin(value: string | undefined) {
  if (!value || !URL.canParse(value)) return undefined;
  const url = new URL(value);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
  return new URL(url.origin);
}

export const coursePreview = {
  url: '/assets/course-preview.png',
  width: 1200,
  height: 630,
  alt: 'TutoAI — Mākslīgā intelekta pamati. 9 moduļi ar laboratorijām un pašpārbaudēm latviešu valodā.',
};

// Resolve site URLs only from the configured app URL, never from request headers.
export function siteUrl(path: string, appUrl: string | undefined = process.env.APP_URL) {
  const origin = webOrigin(appUrl);
  if (!origin) return path;
  return path === '/' ? origin.origin : new URL(path, origin).href;
}

// Next.js substitutes localhost for relative social images when metadataBase is absent.
// In that case the root layout renders relative image tags directly.
export function previewImages(appUrl: string | undefined = process.env.APP_URL) {
  const origin = webOrigin(appUrl);
  return origin ? [{ ...coursePreview, url: new URL(coursePreview.url, origin).href }] : [];
}
