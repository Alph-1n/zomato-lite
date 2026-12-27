"use client";

import { useEffect, useRef, useState } from "react";
import { StarRow } from "./star-row";
import { formatDate } from "@/lib/format";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { Review } from "@/lib/types";

// Past this many characters, a review is clamped with "Read more" instead
// of running the page on indefinitely. A one-word review stays small; this
// component never forces a minimum height.
const CLAMP_THRESHOLD = 280;

export function ReviewCard({
  review,
  highlighted = false,
  animateIn = false,
}: {
  review: Review;
  highlighted?: boolean;
  // True only for the two cards a just-posted review moved: the new
  // highlight, and the previous latest review settling into the list
  // beneath it. Purpose: spatial consistency - showing where each one came
  // from, not decoration on an ordinary page view.
  animateIn?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.comment.length > CLAMP_THRESHOLD;
  const articleRef = useRef<HTMLElement | null>(null);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!animateIn || !articleRef.current) return;
    if (reduceMotion) {
      // Fewer and gentler, not zero: a short fade instead of the slide.
      articleRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 150,
        easing: "ease",
      });
      return;
    }
    articleRef.current.animate(
      [
        { transform: "translateY(-10px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: 250, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
    // Only ever plays once, right when this exact card mounts in this
    // exact spot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <article
      ref={articleRef}
      className={highlighted ? "rounded-xl bg-field px-5 py-5" : "py-5"}
    >
      <div className="flex items-center justify-between gap-3">
        <StarRow value={review.rating} size={14} />
        <time
          className="shrink-0 text-xs tabular-nums text-muted"
          dateTime={review.createdAt}
        >
          {formatDate(review.createdAt)}
        </time>
      </div>
      <p
        className={`mt-2 leading-relaxed text-ink [overflow-wrap:anywhere] ${
          highlighted ? "text-[17px]" : "text-[15px]"
        } ${isLong && !expanded ? "line-clamp-6" : ""}`}
      >
        {review.comment}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="hover-leaf-text press-feedback-simple mt-1 text-sm font-medium text-leaf outline-none"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </article>
  );
}
