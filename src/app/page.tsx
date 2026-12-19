import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Skills from '@/components/Skills';
import Tools from '@/components/Tools';
import Projects from '@/components/Projects';
import Certifications from '@/components/Certifications';
import Experience from '@/components/Experience';
import Contact from '@/components/Contact';
import PageWrapper from '@/components/PageWrapper';
import { prisma } from '@/lib/prisma';

export const dynamic = "force-dynamic";
async function getPortfolio() {
  if (!process.env.DATABASE_POSTGRES_PRISMA_URL) {
    const { default: preview } = await import('@/lib/portfolio-preview.json');
    return { ...preview, project: preview.project.map(row => ({...row, category: ""})), tool: preview.tool.map(row => ({...row, category: ""})) };
  }

  const query = { orderBy: { order: 'asc' } } as const;
  const [skill, project, certification, experience, tool] = await Promise.all([
    prisma.skill.findMany(query),
    prisma.project.findMany(query),
    prisma.certification.findMany(query),
    prisma.experience.findMany(query),
    prisma.tool.findMany(query),
  ]);
  return { skill, project, certification, experience, tool };
}

export default async function Home() {
  const { skill, project, certification, experience, tool } = await getPortfolio();

  return (
    <PageWrapper>
      <main className="portfolio overflow-x-clip min-h-screen font-sans flex flex-col pb-28 md:pb-0" style={{ color: 'var(--text-primary)', WebkitFontSmoothing: 'antialiased' }}>
        <Navbar />
        <Hero />
        <About />
        <Skills skills={skill} />
        <Tools tools={tool} />
        <Projects projects={project} />
        <Experience experiences={experience} />
        <Certifications certs={certification} />
        <Contact />
        
        <footer className="py-8 text-center" style={{ borderTop: '1px solid var(--footer-border)' }}>
          <p className="text-sm font-light tracking-widest" style={{ color: 'var(--text-muted)' }}>
            &copy; {new Date().getFullYear()} ZHICO PRADITA. ALL RIGHTS RESERVED.
          </p>
        </footer>
      </main>
    </PageWrapper>
  );
}
