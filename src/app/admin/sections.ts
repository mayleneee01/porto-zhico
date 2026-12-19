import { Award, BriefcaseBusiness, CodeXml, FolderKanban, Wrench } from 'lucide-react';

export const sections = {
  Project: { title: 'Projects', path: '/admin/projects', icon: FolderKanban, label: 'project' },
  Certification: { title: 'Certifications', path: '/admin/certifications', icon: Award, label: 'credential' },
  Experience: { title: 'Experience', path: '/admin/experience', icon: BriefcaseBusiness, label: 'entry' },
  Skill: { title: 'Skills', path: '/admin/skills', icon: CodeXml, label: 'skill' },
  Tool: { title: 'Tools', path: '/admin/tools', icon: Wrench, label: 'tool' },
};
export type Section = keyof typeof sections;
