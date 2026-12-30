import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { siteUrl, webOrigin } from '@/lib/social-preview';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  // Sitemap entries must be absolute URLs. Without APP_URL, return an empty sitemap.
  if (!webOrigin(process.env.APP_URL)) return [];
  const paths = ['/', ...CURRICULUM_MODULES.map((lesson) => '/moduli/' + lesson.slug), '/vardnica'];
  return paths.map((path) => ({ url: siteUrl(path) }));
}
