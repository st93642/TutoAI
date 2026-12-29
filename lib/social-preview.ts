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
