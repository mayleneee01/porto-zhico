'use client';

import EntryLink from './EntryLink';
import { useRef } from 'react';
import Image from 'next/image';
import { ArrowUpRight, X, CodeXml } from 'lucide-react';
import type { PortfolioEntry } from '@/lib/portfolio-entry';
import type { Project } from '@/generated/prisma';
import FadeIn from './FadeIn';
import SectionTitle from './SectionTitle';

type Work = PortfolioEntry<Project>;

function ProjectCard({ project }: { project: Work }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tech = project.techStack.split(',').map(item => item.trim()).filter(Boolean);

  return (
    <>
      <article className="project-card glass group">
      <button type="button" className="flex flex-col flex-1 text-left w-full"  onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog" aria-label={'Details for ' + project.title}>
        <span className="project-cover">
          {project.image ?
            <Image src={project.image} alt="" fill sizes="(min-width: 1024px) 365px, 50vw" /> :
            <CodeXml size={44} />}
          <span><ArrowUpRight size={19} /></span>
        </span>
        <span className="project-body">
          {project.category && <small>{project.category}</small>}
          <strong>{project.title}</strong>
          <span className="project-summary">{project.description}</span>
          <span className="tech-line">{tech.slice(0, 2).join(' / ')}{tech.length > 2 && '  +' + (tech.length - 2)}</span>
        </span>
      </button>
      {(project.demoUrl || project.githubUrl) && <div className="project-links">
        <EntryLink url={project.demoUrl} />
        {project.githubUrl !== project.demoUrl && <EntryLink url={project.githubUrl} label="GitHub" />}
      </div>}
      </article>
      <dialog ref={dialog} className="work-dialog" aria-labelledby={'title-' + project.id}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <article>
          <button aria-label="Close project" onClick={() => dialog.current?.close()}><X size={20} /></button>
          <h3 id={'title-' + project.id}>{project.title}</h3>
          <p>{project.description}</p>
          <ul>{tech.map((name, i) => <li key={i}>{name}</li>)}</ul>
          <div className="flex flex-wrap gap-6">
            {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer">View project <ArrowUpRight size={16} /></a>}
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>}
          </div>
        </article>
      </dialog>
    </>
  );
}

export default function Projects({ projects }: { projects: Work[] }) {
  return (
    <section id="projects" className="chapter">
      <div className="content-width">
        <SectionTitle>Selected projects</SectionTitle>
        <div className="project-grid">
          {projects.map((project, i) => (
            <FadeIn key={project.id} delay={(i % 3) * 0.08}><ProjectCard project={project} /></FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
