import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, ChevronRight, FolderKanban } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import preview from '@/lib/portfolio-preview.json';
import { sections } from './sections';

export const revalidate = 0;

async function overview() {
  if (!process.env.DATABASE_POSTGRES_PRISMA_URL) {
    return {
      counts: { Project: preview.project.length, Certification: preview.certification.length,
        Experience: preview.experience.length, Skill: preview.skill.length, Tool: preview.tool.length },
      projects: preview.project.slice(0, 4),
    };
  }
  const [Project, Certification, Experience, Skill, Tool, projects] = await Promise.all([
    prisma.project.count(), prisma.certification.count(), prisma.experience.count(),
    prisma.skill.count(), prisma.tool.count(),
    prisma.project.findMany({ orderBy: { order: 'asc' }, take: 4,
      select: { id: true, title: true, techStack: true, image: true } }),
  ]);
  return { counts: { Project, Certification, Experience, Skill, Tool }, projects };
}

export default async function AdminDashboard() {
  const { counts, projects } = await overview();
  return (
    <>
      <div className="page-bar">
        <h1>Overview</h1>
        <Link className="solid" href="/" target="_blank">View site <ArrowUpRight size={17} /></Link>
      </div>
      {!process.env.DATABASE_POSTGRES_PRISMA_URL && <p className="notice">Read-only preview · Database not connected</p>}
      <div className="overview-grid">
        <div className="panel">
          <h2>Portfolio content</h2>
          {Object.entries(sections).map(([key, section]) => (
            <Link className="overview-row" key={key} href={section.path}>
              <section.icon size={20} />
              <span>{section.title}</span>
              <strong>{counts[key as keyof typeof counts]}</strong>
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
        <div className="panel">
          <h2>Selected projects</h2>
          {projects.map(project => (
            <Link href={'/admin/projects?edit=' + encodeURIComponent(project.id)} key={project.id} className="overview-row">
              {project.image ? <Image src={project.image} alt="" width={56} height={44} /> : <FolderKanban size={20} />}
              <span>{project.title}<small>{project.techStack}</small></span>
              <ChevronRight size={16} />
            </Link>
          ))}
          {!projects.length && <p>No projects yet.</p>}
          <Link className="text-link" href="/admin/projects">Manage projects <ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </>
  );
}
