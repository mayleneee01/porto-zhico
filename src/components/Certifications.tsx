'use client';

import { useState, useMemo } from 'react';
import type { PortfolioEntry } from '@/lib/portfolio-entry';
import SectionTitle from './SectionTitle';
import FadeIn from './FadeIn';
import FilterTabs, { FilterCategory } from './FilterTabs';
import { Award, ArrowUpRight } from 'lucide-react';
import { Certification } from '@/generated/prisma';
import Image from 'next/image';

const FILTER_CATEGORIES: FilterCategory[] = [
  { key: 'all', label: 'All' },
  { key: 'certification', label: 'Certification' },
  { key: 'award', label: 'Award' },
];

export default function Certifications({ certs }: { certs: PortfolioEntry<Certification>[] }) {
  const [activeFilter, setActiveFilter] = useState('all');

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: certs.length };
    for (const cert of certs) {
      const cat = cert.category || 'certification';
      result[cat] = (result[cat] || 0) + 1;
    }
    return result;
  }, [certs]);

  const filteredCerts = useMemo(() => {
    if (activeFilter === 'all') return certs;
    return certs.filter(cert => (cert.category || 'certification') === activeFilter);
  }, [certs, activeFilter]);

  return (
    <section id="certifications" className="chapter">
      <div className="content-width">
        <SectionTitle>Milestones</SectionTitle>

        <FadeIn direction="up" delay={0.1}>
          <FilterTabs
            categories={FILTER_CATEGORIES}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            counts={counts}
          />
        </FadeIn>
        
        <div className="milestone-grid">
          {filteredCerts.map((cert, index) => {
            const verified = cert.url && /^https?:\/\//i.test(cert.url);
            const href = verified ? cert.url : cert.image;
            const cover = cert.image
              ? <Image src={cert.image} alt="" fill sizes="(max-width: 767px) 120px, 365px" />
              : <Award size={38} />;
            return (
              <FadeIn key={cert.id} delay={(index % 3) * 0.08}>
                <article className="glass milestone">
                  <div className="certificate">
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer" aria-label={'Buka ' + cert.name}>
                        {cover}
                        <span aria-hidden="true"><ArrowUpRight size={19} /></span>
                      </a>
                    ) : cover}
                  </div>
                  <div className="credential">
                    <small>{cert.category || 'certification'}</small>
                    <h3>{cert.name}</h3>
                    <p>{cert.issuer} {cert.date}</p>
                    {cert.url && !verified && <span>{cert.url}</span>}
                  </div>
                </article>
              </FadeIn>
            );
          })}
          {!filteredCerts.length && <p>No milestones in this category.</p>}
        </div>
      </div>
    </section>
  );
}
