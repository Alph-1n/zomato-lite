"use client";

import { CloseIcon } from "@/app/components/icons";
import { PRICE_LABEL } from "@/lib/types";
import { emptyFilters } from "@/lib/view-params";
import type { ListFilters } from "@/lib/restaurant";

type Chip = { key: string; label: string; onRemove: (filters: ListFilters) => ListFilters };

export function FilterChips({
  filters,
  onChange,
}: {
  filters: ListFilters;
  onChange: (next: ListFilters) => void;
}) {
  const chips: Chip[] = [
    ...(filters.search.trim().length > 0
      ? [
          {
            key: "search",
            label: `"${filters.search.trim()}"`,
            onRemove: (f: ListFilters) => ({ ...f, search: "" }),
          },
        ]
      : []),
    ...filters.cuisine.map((c) => ({
      key: `cuisine-${c}`,
      label: c,
      onRemove: (f: ListFilters) => ({ ...f, cuisine: f.cuisine.filter((v) => v !== c) }),
    })),
    ...filters.price.map((p) => ({
      key: `price-${p}`,
      label: PRICE_LABEL[p],
      onRemove: (f: ListFilters) => ({ ...f, price: f.price.filter((v) => v !== p) }),
    })),
    ...(filters.minRating !== null
      ? [
          {
            key: "rating",
            label: `${filters.minRating.toFixed(1)} and up`,
            onRemove: (f: ListFilters) => ({ ...f, minRating: null }),
          },
        ]
      : []),
    ...(filters.vegOnly
      ? [{ key: "veg", label: "Vegetarian only", onRemove: (f: ListFilters) => ({ ...f, vegOnly: false }) }]
      : []),
    ...filters.area.map((a) => ({
      key: `area-${a}`,
      label: a,
      onRemove: (f: ListFilters) => ({ ...f, area: f.area.filter((v) => v !== a) }),
    })),
  ];

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pb-5">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onChange(chip.onRemove(filters))}
          className="hover-tint press-feedback-simple pill flex items-center gap-1.5 border border-hairline px-3 py-1.5 text-[14px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-leaf"
        >
          {chip.label}
          <CloseIcon size={13} />
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange({ ...emptyFilters(), sort: filters.sort, search: filters.search })}
        className="hover-leaf-text press-feedback-simple text-[14px] font-medium text-leaf underline underline-offset-2 outline-none"
      >
        Clear all
      </button>
    </div>
  );
}
