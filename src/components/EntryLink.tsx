import { ExternalLink } from 'lucide-react';

export default function EntryLink({url, label}: {url?: string | null; label?: string}) {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  const github = /^https?:\/\/(www\.)?github\.com\//i.test(url);
  return <a className="entry-link" href={github ? url.replace(/\.git$/, '') : url} target="_blank" rel="noopener noreferrer">
    {github ? 'GitHub' : label || 'Open URL'} <ExternalLink size={14} />
  </a>;
}
