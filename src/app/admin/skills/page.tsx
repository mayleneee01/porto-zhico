import { prisma } from '@/lib/prisma';
import preview from '@/lib/portfolio-preview.json';
import ContentManager from '@/components/admin/ContentManager';

export const revalidate = 0;

export default async function AdminSkill({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const offline = !process.env.DATABASE_POSTGRES_PRISMA_URL;
  const rows = offline ? preview.skill : await prisma.skill.findMany({
    orderBy: { order: 'asc' },
    select: { id: true, name: true, category: true, icon: true },
  });
  return <ContentManager model="Skill" rows={rows} preview={offline} initialId={edit} />;
}
