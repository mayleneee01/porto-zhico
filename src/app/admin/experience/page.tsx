import { prisma } from '@/lib/prisma';
import preview from '@/lib/portfolio-preview.json';
import ContentManager from '@/components/admin/ContentManager';

export const revalidate = 0;

export default async function AdminExperience({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const offline = !process.env.DATABASE_POSTGRES_PRISMA_URL;
  const rows = offline ? preview.experience : await prisma.experience.findMany({
    orderBy: { order: 'asc' },
    select: { id: true, position: true, company: true, date: true, description: true, icon: true, category: true, gpa: true },
  });
  return <ContentManager model="Experience" rows={rows} preview={offline} initialId={edit} />;
}
