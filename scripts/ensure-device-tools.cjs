const { PrismaClient } = require('../src/generated/prisma');
const preview = require('../src/lib/portfolio-preview.json');

async function main() {
  if (process.env.VERCEL !== '1') return;
  const db = new PrismaClient();
  try {
    await db.$executeRawUnsafe('ALTER TABLE "Tool" ADD COLUMN IF NOT EXISTS "category" TEXT NOT NULL DEFAULT \'\'');
    const names = preview.tool.map(tool => tool.name);
    const existing = await db.tool.findMany({
      where: { name: { in: names } },
      select: { name: true },
    });
    const known = new Set(existing.map(item => item.name.toLocaleLowerCase()));
    const max = await db.tool.aggregate({ _max: { order: true } });
    let order = (max._max.order ?? -1) + 1;
    const missing = preview.tool
      .filter(tool => !known.has(tool.name.toLocaleLowerCase()))
      .map(tool => ({
        name: tool.name,
        icon: tool.icon,
        category: tool.category ?? '',
        order: order++,
      }));
    if (missing.length) {
      await db.tool.createMany({ data: missing });
      console.log(`Added ${missing.length} portfolio tools`);
    } else {
      console.log('Portfolio tools already present');
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch(error => {
  console.error('Portfolio tools update failed', error.code ?? error.name);
  process.exitCode = 1;
});
