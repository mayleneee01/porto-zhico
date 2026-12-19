'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { sections } from './sections';
import './admin.css';

const navigation = [
  { title: 'Overview', path: '/admin', icon: LayoutDashboard },
  ...Object.values(sections),
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  async function logout() {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error();
      router.replace('/admin/login');
      router.refresh();
    } catch {
      setFailed(true);
    }
  }

  if (pathname === '/admin/login') return <div className="admin">{children}</div>;

  return (
    <div className="admin workspace" onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
      <header>
        <Link href="/admin" onClick={() => setOpen(false)}>Portfolio admin</Link>
        <button aria-expanded={open} aria-controls="sidebar" aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </header>
      {open && <button className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <aside id="sidebar" data-open={open}>
        <div className="identity">
          <Image src="/zhico-itera.webp" alt="" width={46} height={46} />
          <div>Zhico Pradita<small>Portfolio admin</small></div>
        </div>
        <nav aria-label="Admin">
          {navigation.map(({ title, path, icon: Icon }) => (
            <Link key={path} href={path} aria-current={pathname === path ? 'page' : undefined}
              onClick={() => setOpen(false)}>
              <Icon size={19} />{title}
            </Link>
          ))}
        </nav>
        <div className="sidebar-actions">
          <Link href="/" target="_blank"><ArrowUpRight size={19} />View portfolio</Link>
          <button onClick={logout}><LogOut size={18} />Sign out</button>
          {failed && <small role="alert">Sign out failed. Please try again.</small>}
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
