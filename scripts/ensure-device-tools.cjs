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
    const skillNames = preview.skill.map(skill => skill.name);
    const presentSkills = await db.skill.findMany({
      where: { name: { in: skillNames } },
      select: { name: true },
    });
    const knownSkills = new Set(presentSkills.map(skill => skill.name.toLocaleLowerCase()));
    const maxSkill = await db.skill.aggregate({ _max: { order: true } });
    let skillOrder = (maxSkill._max.order ?? -1) + 1;
    const newSkills = preview.skill
      .filter(skill => !knownSkills.has(skill.name.toLocaleLowerCase()))
      .map(skill => ({
        name: skill.name,
        icon: skill.icon ?? null,
        category: skill.category ?? 'OTHER SKILLS',
        order: skillOrder++,
      }));
    if (newSkills.length) {
      await db.skill.createMany({ data: newSkills });
      console.log(`Added ${newSkills.length} portfolio skills`);
    } else {
      console.log('Portfolio skills already present');
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch(error => {
  console.error('Portfolio tools update failed', error.code ?? error.name);
  process.exitCode = 1;
});
