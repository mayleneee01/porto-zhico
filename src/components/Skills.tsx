import type { PortfolioEntry } from '@/lib/portfolio-entry';
import SectionTitle from './SectionTitle';
import FadeIn from './FadeIn';
import Image from 'next/image';
import * as Icons from 'lucide-react';
import { Skill } from '@/generated/prisma';

const SKILL_CONFIG: Record<string, { category: string; icon: string }> = {
  'Penetration Testing': { category: 'OFFENSIVE SECURITY', icon: 'Target' },
  'Vulnerability Assessment': { category: 'OFFENSIVE SECURITY', icon: 'Bug' },
  'Reconnaissance & OSINT': { category: 'OFFENSIVE SECURITY', icon: 'Crosshair' },
  'Web Application Exploitation': { category: 'OFFENSIVE SECURITY', icon: 'Bug' },
  'Red Teaming': { category: 'OFFENSIVE SECURITY', icon: 'Crosshair' },
  'Log Monitoring & Analysis': { category: 'DEFENSIVE SECURITY', icon: 'ShieldAlert' },
  'Network Security': { category: 'DEFENSIVE SECURITY', icon: 'Shield' },
  'Incident Response': { category: 'DEFENSIVE SECURITY', icon: 'ShieldAlert' },
  'Email Investigation & Phishing Analysis': { category: 'INVESTIGATION & ANALYSIS', icon: 'FileSearch' },
  'Malware Analysis': { category: 'INVESTIGATION & ANALYSIS', icon: 'Search' },
};

export default function Skills({ skills }: { skills: PortfolioEntry<Skill>[] }) {
  const renderIcon = (name: string | null) => {
    if (!name) return <Icons.Code2 size={20} />;

    const isImageUrl =
      name.startsWith('http://') ||
      name.startsWith('https://') ||
      name.startsWith('/') ||
      name.startsWith('data:');

    if (isImageUrl) {
      return <Image width={20} height={20} unoptimized src={name} alt="" className="w-5 h-5 object-contain" />;
    }

    const IconComponent = Icons.icons[name as keyof typeof Icons.icons];
    return IconComponent ? <IconComponent size={20} /> : <Icons.Code2 size={20} />;
  };

  const groupedSkills = skills.reduce((acc, skill) => {
    const category = skill.category || SKILL_CONFIG[skill.name]?.category || 'OTHER SKILLS';
    const icon = skill.icon || SKILL_CONFIG[skill.name]?.icon || 'Code2';

    if (!acc[category]) acc[category] = [];
    acc[category].push({ ...skill, configuredIcon: icon });
    return acc;
  }, {} as Record<string, (PortfolioEntry<Skill> & { configuredIcon: string })[]>);

  const displayCategories = Object.keys(groupedSkills);

  return (
    <section id="skills" className="chapter">
      <div className="content-width">
        <SectionTitle>Skills</SectionTitle>
        {skills.length === 0 && (
          <div className="text-center" style={{ color: 'var(--text-muted)' }}>No skills added yet.</div>
        )}

        <div className="skill-grid">
          {displayCategories.map((category) => {
            const categorySkills = groupedSkills[category];
            if (!categorySkills || categorySkills.length === 0) return null;

            return (
              <div key={category} className="skill-list">
                <h3>{category.toLowerCase()}</h3>
                {categorySkills.map((skill, index) => (
                  <FadeIn key={skill.id} delay={index * 0.05}>
                    <div className="group">
                      {renderIcon(skill.configuredIcon)}
                      {skill.name}
                    </div>
                  </FadeIn>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
