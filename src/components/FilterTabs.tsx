'use client';

export interface FilterCategory {
  key: string;
  label: string;
}

interface FilterTabsProps {
  categories: FilterCategory[];
  activeFilter: string;
  onFilterChange: (key: string) => void;
  counts: Record<string, number>;
}

export default function FilterTabs({ categories, activeFilter, onFilterChange, counts }: FilterTabsProps) {
  return (
    <div className="filters">
      {categories.map(cat => (
        <button key={cat.key} className="filter-tab" aria-pressed={activeFilter === cat.key}
          onClick={() => onFilterChange(cat.key)}>
          {cat.label} <span>{counts[cat.key] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
