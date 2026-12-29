"use client";

import type { RatingBreakdownEntry } from "@/lib/types";
import { usePointerPress } from "@/lib/use-pointer-press";

function BreakdownRow({
  row,
  isSelected,
  onSelect,
}: {
  row: RatingBreakdownEntry;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const press = usePointerPress();

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={`Filter by ${row.rating} star${row.rating === 1 ? "" : "s"}, ${row.count} review${row.count === 1 ? "" : "s"}, ${row.share} percent`}
      onClick={onSelect}
      data-pressed={press.pressed}
      {...press.bind}
      className={`press-feedback flex items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none transition-colors duration-150 hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-leaf ${
        isSelected ? "bg-white" : ""
      }`}
    >
      <span className="w-3 shrink-0 text-[13px] tabular-nums text-muted">{row.rating}</span>
      <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
        <span
          className="absolute inset-y-0 left-0 block h-full w-full origin-left rounded-full bg-star"
          style={{
            transform: `scaleX(${row.share / 100})`,
            transitionProperty: "transform",
            transitionDuration: "250ms",
            transitionTimingFunction: "var(--ease-out)",
          }}
        />
      </span>
      <span className="w-8 shrink-0 text-right text-[13px] tabular-nums text-muted">{row.count}</span>
    </button>
  );
}

// Five rows, 5 stars down to 1. Each row is also a button that filters the
// list to that rating - count and share both arrive already computed from
// the backend; this component only draws them.
export function RatingBreakdown({
  breakdown,
  selected,
  onSelect,
  onClear,
}: {
  breakdown: RatingBreakdownEntry[];
  selected: number | null;
  onSelect: (rating: number) => void;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col gap-1" role="group" aria-label="Filter reviews by rating">
      {breakdown.map((row) => (
        <BreakdownRow
          key={row.rating}
          row={row}
          isSelected={selected === row.rating}
          onSelect={() => onSelect(row.rating)}
        />
      ))}

      {selected !== null && (
        <button
          type="button"
          onClick={onClear}
          className="hover-leaf-text press-feedback-simple mt-1 self-start text-[13px] font-medium text-leaf underline underline-offset-2 outline-none"
        >
          Show all reviews
        </button>
      )}
    </div>
  );
}
