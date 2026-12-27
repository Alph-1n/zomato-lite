"use client";

import { SORT_OPTIONS, type SortKey } from "@/lib/types";

// A plain native <select> - the review list already has Standard controls
// to spare, so this one does not need to be reinvented.
export function SortSelect({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (next: SortKey) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      Sort
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortKey)}
        className="rounded-lg border border-edge/50 bg-surface px-2.5 py-1.5 text-sm text-ink outline-none transition-colors duration-150 focus-visible:border-leaf"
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
