"use client";

import { useRef } from "react";
import { RATING_WORDS } from "@/lib/format";
import { usePointerPress } from "@/lib/use-pointer-press";

// The rating control used by both the review composer and the dish-rating
// form, built as a real radio group: arrow keys move the selection, a
// screen reader hears "4 of 5 stars, Very good", and every star is at
// least 44px so it is easy to tap.

const STAR_PATH =
  "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z";

function StarButton({
  n,
  checked,
  filled,
  isTabStop,
  onSelect,
  onKeyDown,
  buttonRef,
}: {
  n: number;
  checked: boolean;
  filled: boolean;
  isTabStop: boolean;
  onSelect: () => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  // Press feedback (scale) only on a real pointer press - never on the
  // Enter/Space keyboard activation of this same button.
  const press = usePointerPress();

  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={checked ? `${n} of 5 stars, ${RATING_WORDS[n]}` : `${n} of 5 stars`}
      tabIndex={isTabStop ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      data-pressed={press.pressed}
      {...press.bind}
      className="hover-tint press-feedback grid h-11 w-11 place-items-center rounded-xl outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2"
    >
      <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={STAR_PATH}
          fill={filled ? "var(--star)" : "none"}
          stroke={filled ? "var(--star-outline)" : "var(--input-border)"}
          strokeWidth={filled ? 1.2 : 1.8}
          strokeLinejoin="round"
          style={{ transition: "fill 160ms ease, stroke 160ms ease" }}
        />
      </svg>
    </button>
  );
}

export function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  const starRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function move(toIndex: number) {
    onChange(toIndex + 1);
    starRefs.current[toIndex]?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent, index: number) {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      move(Math.min(4, index + 1));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      move(Math.max(0, index - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      move(0);
    } else if (event.key === "End") {
      event.preventDefault();
      move(4);
    }
  }

  return (
    <div role="radiogroup" aria-label="Rating" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n, index) => {
        const checked = value === n;
        const filled = value > 0 && n <= value;
        // Roving tabindex: only one star is ever a Tab stop, so Tab moves
        // past the whole group in one step, like any native radio group.
        const isTabStop = value === 0 ? index === 0 : checked;

        return (
          <StarButton
            key={n}
            n={n}
            checked={checked}
            filled={filled}
            isTabStop={isTabStop}
            onSelect={() => onChange(n)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            buttonRef={(el) => {
              starRefs.current[index] = el;
            }}
          />
        );
      })}
    </div>
  );
}
