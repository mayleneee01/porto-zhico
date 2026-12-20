import { prisma } from '@/lib/prisma';
import preview from '@/lib/portfolio-preview.json';
import ContentManager from '@/components/admin/ContentManager';

export const revalidate = 0;

export default async function AdminTool({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const offline = !process.env.DATABASE_POSTGRES_PRISMA_URL;
  const rows = offline ? preview.tool.map(tool => ({ ...tool, category: tool.category ?? "" })) : await prisma.tool.findMany({
    orderBy: { order: 'asc' },
    select: { id: true, category: true, name: true, icon: true },
  });
  return <ContentManager model="Tool" rows={rows} preview={offline} initialId={edit} />;
}
