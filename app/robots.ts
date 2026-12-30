import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { siteUrl, webOrigin } from '@/lib/social-preview';

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const configured = webOrigin(process.env.APP_URL);
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(configured ? { sitemap: siteUrl('/sitemap.xml') } : {}),
  };
}
