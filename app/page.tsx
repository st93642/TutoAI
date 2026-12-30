import type { Metadata } from 'next';
import { connection } from 'next/server';
import { DashboardView } from '@/components/views/DashboardView';
import { siteUrl } from '@/lib/social-preview';

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  return { alternates: { canonical: siteUrl('/') } };
}

export default function HomePage() {
  return <DashboardView />;
}
