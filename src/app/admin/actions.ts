'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { put } from '@vercel/blob';
import { normalizeIcon } from '@/lib/icon-options';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import type { Section } from './sections';

async function authorize() {
  const token = (await cookies()).get('admin_token')?.value;
  if (!token || (await decrypt(token)).role !== 'admin') throw new Error('Unauthorized');
}

function refresh() {
  revalidatePath('/admin', 'layout');
  revalidatePath('/');
}

export async function reorderItems(model: Section, items: { id: string; order: number }[]) {
  await authorize();
  await prisma.$transaction(items.map(({id}, order) => {
    const args = {where: {id}, data: {order}, select: {id:true}};
    switch (model) {
      case 'Experience': return prisma.experience.update(args);
      case 'Project': return prisma.project.update(args);
      case 'Certification': return prisma.certification.update(args);
      case 'Skill': return prisma.skill.update(args);
      case 'Tool': return prisma.tool.update(args);
      default: throw new Error('Unknown section');
    }
  }));
  refresh();
}

async function upload(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || !file.size) return undefined;
  if (!/^image\/(png|jpeg|webp|gif|avif|svg\+xml)$/.test(file.type)) throw new Error('Invalid image');
  if (process.env.PORTFOLIO_LOCAL === '1' && !process.env.VERCEL) {
    return 'data:' + file.type + ';base64,' + Buffer.from(await file.arrayBuffer()).toString('base64');
  }
  return (await put(file.name.replace(/[^a-zA-Z0-9._-]/g, '-'), file, {access:'public', addRandomSuffix:true})).url;
}

export async function changeEntry(model: Section, mode: 'add' | 'edit' | 'delete', form: FormData) {
  await authorize();
  const field = (key: string) => String(form.get(key) || '').trim();
  const where = {id: field('id')};
  if (mode === 'delete') {
    switch (model) {
      case 'Project': await prisma.project.delete({where}); break;
      case 'Tool': await prisma.tool.delete({where}); break;
      case 'Skill': await prisma.skill.delete({where}); break;
      case 'Certification': await prisma.certification.delete({where}); break;
      case 'Experience': await prisma.experience.delete({where}); break;
      default: throw new Error('Unknown section');
    }
    refresh();
    return;
  }
  const name = field('name');
  const category = field('category');
  const date = field('date');
  const description = field('description');
  const add = mode === 'add';
  const link = (key: string) => {
    const value = field(key);
    if (value && !/^https?:\/\//i.test(value)) throw new Error('Invalid URL');
    return value || null;
  };
  switch (model) {
    case 'Project': {
      const data = { title:field('title'), category, description, techStack:field('techStack'),
        demoUrl:link('demoUrl'), githubUrl:link('githubUrl'), image:await upload(form.get('imageFile')) };
      if (add) await prisma.project.create({data:{...data, order:await nextOrder(model)}});
      else await prisma.project.update({where,data});
      break;
    }
    case 'Certification': {
      const data = {name, issuer:field('issuer'), date, category:category || 'certification',
        url:field('url') || null, image:await upload(form.get('imageFile'))};
      if (add) await prisma.certification.create({data:{...data, order:await nextOrder(model)}});
      else await prisma.certification.update({where,data});
      break;
    }
    case 'Experience': {
      const data = {position:field('position'), company:field('company'), date, description,
        category:category || 'professional', gpa:field('gpa') || null, icon:await upload(form.get('iconFile'))};
      if (add) await prisma.experience.create({data:{...data, order:await nextOrder(model)}});
      else await prisma.experience.update({where,data});
      break;
    }
    case 'Skill': {
      const data = {name, category:category || 'OTHER SKILLS', icon:normalizeIcon(form.get('icon'))};
      if (add) await prisma.skill.create({data:{...data, order:await nextOrder(model)}});
      else await prisma.skill.update({where,data});
      break;
    }
    case 'Tool': {
      const data = {name, category, icon:await upload(form.get('iconFile'))};
      if (add) await prisma.tool.create({data:{...data, order:await nextOrder(model)}});
      else await prisma.tool.update({where,data});
      break;
    }
    default: throw new Error('Unknown section');
  }
  refresh();
}

async function nextOrder(model: Section) {
  const args = {_max:{order:true}} as const;
  switch (model) {
    case 'Project': return ((await prisma.project.aggregate(args))._max.order ?? -1) + 1;
    case 'Tool': return ((await prisma.tool.aggregate(args))._max.order ?? -1) + 1;
    case 'Skill': return ((await prisma.skill.aggregate(args))._max.order ?? -1) + 1;
    case 'Certification': return ((await prisma.certification.aggregate(args))._max.order ?? -1) + 1;
    case 'Experience': return ((await prisma.experience.aggregate(args))._max.order ?? -1) + 1;
  }
}
