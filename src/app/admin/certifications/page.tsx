import { prisma } from '@/lib/prisma';
import preview from '@/lib/portfolio-preview.json';
import ContentManager from '@/components/admin/ContentManager';

export const revalidate = 0;

export default async function AdminCertification({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const offline = !process.env.DATABASE_POSTGRES_PRISMA_URL;
  const rows = offline ? preview.certification : await prisma.certification.findMany({
    orderBy: { order: 'asc' },
    select: { id: true, name: true, issuer: true, date: true, image: true, url: true, category: true },
  });
  return <ContentManager model="Certification" rows={rows} preview={offline} initialId={edit} />;
}
