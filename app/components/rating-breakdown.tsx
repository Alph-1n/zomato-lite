"use client";

import { useRef } from "react";
import type { RatingBreakdownEntry } from "@/lib/types";
import { usePointerPress } from "@/lib/use-pointer-press";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

function BreakdownRow({
  row,
  isSelected,
  isTabStop,
  onSelect,
  onKeyDown,
  buttonRef,
}: {
  row: RatingBreakdownEntry;
  isSelected: boolean;
  isTabStop: boolean;
  onSelect: () => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const press = usePointerPress();
  const reduceMotion = usePrefersReducedMotion();

  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={isSelected}
      aria-label={`Filter by ${row.rating} star${row.rating === 1 ? "" : "s"}, ${row.count} review${row.count === 1 ? "" : "s"}, ${row.share} percent`}
      tabIndex={isTabStop ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      data-pressed={press.pressed}
      {...press.bind}
      className={`press-feedback flex min-h-11 items-center gap-3 rounded-lg px-2 text-left outline-none transition-colors duration-150 hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-leaf ${
        isSelected ? "bg-white" : ""
      }`}
    >
      <span className="w-3 shrink-0 text-[14px] tabular-nums text-muted">{row.rating}</span>
      <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
        <span
          className="absolute inset-y-0 left-0 block h-full w-full origin-left rounded-full bg-star"
          style={{
            transform: `scaleX(${row.share / 100})`,
            transitionProperty: "transform",
            // Fewer and gentler, not zero: the bar still reaches its new
            // length, just without the moving transform a reduced-motion
            // reader asked to avoid.
            transitionDuration: reduceMotion ? "0ms" : "250ms",
            transitionTimingFunction: "var(--ease-out)",
          }}
        />
      </span>
      <span className="w-8 shrink-0 text-right text-[14px] tabular-nums text-muted">{row.count}</span>
    </button>
  );
}

// Five rows, 5 stars down to 1, as a real radiogroup: arrow keys move
// between them, matching the keyboard pattern used by the star picker and
// the homepage's own rating filter. Clicking the already-selected row
// clears it, so "none selected" stays reachable without a separate radio
// option - the backend-computed count and share are only ever drawn here,
// never recalculated.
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
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function move(toIndex: number) {
    const clamped = Math.max(0, Math.min(breakdown.length - 1, toIndex));
    rowRefs.current[clamped]?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent, index: number) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      move(0);
    } else if (event.key === "End") {
      event.preventDefault();
      move(breakdown.length - 1);
    }
  }

  return (
    <div className="flex flex-col gap-1" role="radiogroup" aria-label="Filter reviews by rating">
      {breakdown.map((row, index) => {
        const isSelected = selected === row.rating;
        const isTabStop = selected === null ? index === 0 : isSelected;
        return (
          <BreakdownRow
            key={row.rating}
            row={row}
            isSelected={isSelected}
            isTabStop={isTabStop}
            onSelect={() => onSelect(row.rating)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            buttonRef={(el) => {
              rowRefs.current[index] = el;
            }}
          />
        );
      })}

      {selected !== null && (
        <button
          type="button"
          onClick={onClear}
          className="hover-leaf-text press-feedback-simple mt-1 self-start text-[14px] font-medium text-leaf underline underline-offset-2 outline-none"
        >
          Show all reviews
        </button>
      )}
    </div>
  );
}
