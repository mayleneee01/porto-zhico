'use client';

import { useState, useMemo } from 'react';
import type { PortfolioEntry } from '@/lib/portfolio-entry';
import SectionTitle from './SectionTitle';
import FadeIn from './FadeIn';
import FilterTabs, { FilterCategory } from './FilterTabs';
import { Experience as ExperienceModel } from '@/generated/prisma';
import Image from 'next/image';

const FILTER_CATEGORIES: FilterCategory[] = [
  { key: 'all', label: 'All' },
  { key: 'professional', label: 'Professional' },
  { key: 'education', label: 'Education' },
  { key: 'organization', label: 'Organization' },
];

export default function Experience({ experiences }: { experiences: PortfolioEntry<ExperienceModel>[] }) {
  const [activeFilter, setActiveFilter] = useState('all');

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: experiences.length };
    for (const exp of experiences) {
      const cat = exp.category || 'professional';
      result[cat] = (result[cat] || 0) + 1;
    }
    return result;
  }, [experiences]);

  const filteredExperiences = useMemo(() => {
    if (activeFilter === 'all') return experiences;
    return experiences.filter(exp => (exp.category || 'professional') === activeFilter);
  }, [experiences, activeFilter]);

  return (
    <section id="experience" className="chapter">
      <div className="content-width">
        <SectionTitle>Experience</SectionTitle>

        <FadeIn direction="up" delay={0.1}>
          <FilterTabs
            categories={FILTER_CATEGORIES}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            counts={counts}
          />
        </FadeIn>

        <div className="career">
          {filteredExperiences.map((exp, index) => (
            <FadeIn key={exp.id} className="career-row" delay={(index % 2) * 0.08}>
              <div className="career-date">{exp.date}</div>
              <article className="exp-card glass">
                <div className="employer">
                  {exp.icon && <Image src={exp.icon} alt="" width={44} height={44} />}
                  <div>
                    <h3>{exp.position}</h3>
                    <h4>{exp.company}</h4>
                  </div>
                </div>
                <p>{exp.description}</p>
                <small>{exp.category || 'professional'}{exp.gpa && '  /  GPA ' + exp.gpa}</small>
              </article>
            </FadeIn>
          ))}
          {!filteredExperiences.length && <p>No experience in this category.</p>}
        </div>
      </div>
    </section>
  );
}
