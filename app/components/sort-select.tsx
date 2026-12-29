"use client";

import { SORT_OPTIONS, type SortKey } from "@/lib/types";

export function SortSelect({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (next: SortKey) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-[14px] text-muted">
      Sort
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortKey)}
        className="pill border border-hairline bg-surface px-3 py-1.5 text-[14px] text-ink outline-none transition-colors duration-150 focus-visible:border-leaf"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
