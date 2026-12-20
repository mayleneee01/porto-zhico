import preview from '@/lib/portfolio-preview.json';
import type { PortfolioEntry } from '@/lib/portfolio-entry';
import type { Tool } from '@/generated/prisma';
import type { CSSProperties } from 'react';
import Image from 'next/image';
import { icons, Terminal } from 'lucide-react';
import FadeIn from './FadeIn';
import SectionTitle from './SectionTitle';

// Local Simple Icons 16.41.0 vectors and three marks from the original portfolio.
// Match the original asset IDs so new admin uploads still take precedence.
const brands: Record<string, [string, string]> = {
  python: ['python', '#4387be'],
  burpsuite: ['burpsuite', '#ff763e'],
  wireshark: ['wireshark', '#489adf'],
  bash: ['gnubash', '#55b66b'],
  zapowasp: ['zap', '#5993df'],
  nmap: ['nmap.png', '#57a5c9'],
  ciscopackettracer: ['cisco', '#10acd7'],
  vscodium: ['vscodium', '#4893d8'],
  parrotos: ['parrotsecurity', '#1bbad2'],
  metasploit: ['metasploit', '#379adf'],
  sqlmap: ['sqlmap.png', '#ef4753'],
  wazuh: ['wazuh.webp', '#458af0'],
  openvpn: ['openvpn', '#f88423'],
  docker: ['docker', '#2496ed'],
  virtualbox: ['virtualbox', '#559de6'],
  postgresql: ['postgresql', '#4169e1'],
  redis: ['redis', '#d82c20'],
  nginx: ['nginx', '#009639'],
  apache: ['apache', '#d22128'],
  openssl: ['openssl', '#ed6572'],
  git: ['git', '#f05032'],
  nodejs: ['nodejs', '#5fa04e'],
  rust: ['rust', '#dc815c'],
  hashcat: ['hashcat', '#d9e1eb'],
  go: ['go', '#00add8'],
  sqlite: ['sqlite', '#0f80cc'],
  aircrackng: ['aircrackng.png', '#4cb5a5'],
  shodan: ['shodan.png', '#f05032'],
  maltego: ['maltego.png', '#e6a329'],
  ghidra: ['ghidra.svg', '#a63936'],
  awscli: ['awscli.svg', '#232f3e'],
  azurecli: ['azurecli.svg', '#0078d4'],
  gdb: ['gdb.svg', '#e34f26'],
  hydra: ['hydra.png', '#5b6e91'],
  johntheripper: ['johntheripper.png', '#c7a342'],
  reconng: ['reconng.png', '#4e8d7c'],
  subfinder: ['subfinder.svg', '#6b8cc7'],
  tcpdump: ['tcpdump.svg', '#6d8a96'],
};

function ToolMark({ tool }: { tool: PortfolioEntry<Tool> }) {
  const brand = brands[tool.name.toLowerCase().replace(/[^a-z0-9]/g, '')];
  const icon = tool.icon ?? '';
  if (brand && (!icon || preview.tool.some(item => item.name === tool.name && item.icon === icon))) {
    const [file, color] = brand;
    return (
      <span className="tool-mark" style={{ '--brand': color } as CSSProperties}>
        {file.includes('.')
          ? <Image src={'/tools/' + file} width={36} height={36} alt="" unoptimized />
          : <i aria-hidden="true" style={{ maskImage: 'url(/tools/' + file + '.svg)' }} />}
      </span>
    );
  }
  const Icon = icons[icon as keyof typeof icons] || Terminal;
  return (
    <span className="tool-mark">
      {/^(https?:|data:|\/)/.test(icon)
        ? <Image width={36} height={36} unoptimized src={icon} alt="" />
        : <Icon size={26} />}
    </span>
  );
}

const categories = [
  { title: 'Security testing', names: ['burpsuite', 'zapowasp', 'owaspzap', 'metasploit', 'sqlmap', 'nmap'] },
  { title: 'Network & monitoring', names: ['wireshark', 'wazuh', 'ciscopackettracer', 'openvpn'] },
  { title: 'Development & systems', names: ['python', 'vscodium', 'bash', 'parrotos'] },
  { title: 'Other tools', names: [] },
];

function categoryOf(name: string) {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return categories.find(group => group.names.includes(key)) ?? categories[categories.length - 1];
}

export default function Tools({ tools }: { tools: PortfolioEntry<Tool>[] }) {
  if (!tools.length) return null;
  const groups = new Map<string, typeof tools>();
  for (const tool of tools) {
    const title = tool.category || categoryOf(tool.name).title;
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title)!.push(tool);
  }
  return (
    <section id="tools" className="chapter">
      <div className="content-width">
        <SectionTitle>Tools &amp; software</SectionTitle>
        <div className="tool-grid">
          {Array.from(groups, ([title, entries]) => {
            return (
              <FadeIn key={title}>
                <h3>{title}</h3>
                <ul>
                  {entries.map(tool => (
                    <li key={tool.id}>
                      <ToolMark tool={tool} />
                      {tool.name}
                    </li>
                  ))}
                </ul>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
