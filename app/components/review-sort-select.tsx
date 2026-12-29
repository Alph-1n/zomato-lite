"use client";

import { REVIEW_SORT_OPTIONS, type ReviewSortKey } from "@/lib/types";

export function ReviewSortSelect({
  value,
  onChange,
}: {
  value: ReviewSortKey;
  onChange: (next: ReviewSortKey) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-[14px] text-muted">
      Sort
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as ReviewSortKey)}
        className="pill border border-hairline bg-surface px-3 py-1.5 text-[14px] text-ink outline-none transition-colors duration-150 focus-visible:border-leaf"
      >
        {REVIEW_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
