'use client';

import { useState } from 'react';
import { icons, CodeXml } from 'lucide-react';
import { ICON_OPTIONS } from '@/lib/icon-options';

export default function IconSelect({ value }: { value?: string | null }) {
  const [icon, setIcon] = useState(value === 'CodeXml' ? 'Code2' : value || 'Code2');
  const Icon = icons[icon as keyof typeof icons] ?? CodeXml;

  return (
    <label>
      Skill icon
      <span className="icon-field">
        <Icon size={18} />
        <select name="icon" value={icon} onChange={event => setIcon(event.target.value)}>
          {ICON_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </span>
    </label>
  );
}
