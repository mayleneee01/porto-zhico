'use client';

import { useEffect, useState, useRef, type CSSProperties } from 'react';
import { Home, FolderKanban, BriefcaseBusiness, Award, Mail, Sun, Moon, Wrench, CodeXml, ArrowUpRight } from 'lucide-react';
import { useTheme } from './ThemeProvider';

const links = [
  { id: 'home', name: 'Home', icon: Home },
  { id: 'skills', name: 'Skills', icon: CodeXml },
  { id: 'tools', name: 'Tools', icon: Wrench },
  { id: 'projects', name: 'Projects', icon: FolderKanban },
  { id: 'experience', name: 'Experience', short: 'Career', icon: BriefcaseBusiness },
  { id: 'certifications', name: 'Milestones', short: 'Awards', icon: Award },
  { id: 'contact', name: 'Contact', icon: Mail },
];

const mobileLinks = [...links.slice(1, 4), links[0], ...links.slice(4)];

export default function Navbar() {
  const [active, setActive] = useState('home');
  const pending = useRef<string | null>(null);
  const selected = mobileLinks.findIndex(link => link.id === active);
  const ActiveIcon = mobileLinks[selected]?.icon ?? Home;
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const track = () => {
      if (pending.current) return;
      if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1) {
        setActive('contact');
        return;
      }
      const visible = sections.filter(s => s.getBoundingClientRect().top <= innerHeight * 0.4);
      const id = visible.at(-1)?.id;
      setActive(!id || id === 'about' ? 'home' : id);
    };
    const release = () => { pending.current = null; track(); };
    const events = ['scrollend', 'touchstart', 'wheel', 'keydown'];
    events.forEach(event => window.addEventListener(event, release, { passive: true }));
    track();
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    return () => {
      events.forEach(event => window.removeEventListener(event, release));
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, []);

  return (
    <>
      <nav aria-label="Portfolio" className="site-nav" data-neutral={active !== 'home'}>
        {links.map(({ id, name }) => (
          <a key={id} className="desktop-link" href={'#' + id} aria-current={active === id ? 'location' : undefined}>
            {name}{id === 'contact' && <ArrowUpRight size={15} />}
          </a>
        ))}
        <button className="mode-switch" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </nav>
      <nav className="notch" data-neutral={active !== 'home'} aria-label="Mobile portfolio"
        style={{ '--slot': ((selected + 0.5) * 100 / mobileLinks.length) + '%' } as CSSProperties}>
        <span className="notch-body" aria-hidden="true" />
        <span className="notch-bubble" aria-hidden="true"><ActiveIcon size={22} /></span>
        {mobileLinks.map(({ id, name, short, icon: Icon }) => (
          <a key={id} href={'#' + id} aria-label={name}
            onClick={() => {
              pending.current = id;
              setActive(id);
              window.setTimeout(() => {
                if (pending.current === id) pending.current = null;
              }, 1500);
            }}
            aria-current={active === id ? 'location' : undefined}>
            <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
            {short || name}
          </a>
        ))}
      </nav>
    </>
  );
}
