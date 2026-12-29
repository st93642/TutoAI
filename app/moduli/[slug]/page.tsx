import { notFound } from 'next/navigation';
import { ModuleView } from '@/components/views/ModuleView';
import { CURRICULUM_MODULES } from '@/data/curriculum';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CURRICULUM_MODULES.map(({ slug }) => ({ slug }));
}

async function getLesson({ params }: Props) {
  const { slug } = await params;
  return CURRICULUM_MODULES.find((lesson) => lesson.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const lesson = await getLesson(props);
  return {
    title: lesson.titleLv,
    description: lesson.summary,
    openGraph: {
      title: `${lesson.titleLv} · TutoAI`,
      description: lesson.summary,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${lesson.titleLv} · TutoAI`,
      description: lesson.summary,
    },
  };
}

export default async function ModulePage(props: Props) {
  const lesson = await getLesson(props);
  return <ModuleView moduleId={lesson.id} />;
}
