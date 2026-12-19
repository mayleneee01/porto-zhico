import { prisma } from '@/lib/prisma';
import preview from '@/lib/portfolio-preview.json';
import ContentManager from '@/components/admin/ContentManager';

export const revalidate = 0;

export default async function AdminProject({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const offline = !process.env.DATABASE_POSTGRES_PRISMA_URL;
  const rows = offline ? preview.project : await prisma.project.findMany({
    orderBy: { order: 'asc' },
    select: { id: true, category: true, title: true, description: true, image: true, techStack: true, demoUrl: true, githubUrl: true },
  });
  return <ContentManager model="Project" rows={rows} preview={offline} initialId={edit} />;
}
