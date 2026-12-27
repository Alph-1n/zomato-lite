"use client";

import { useState } from "react";
import { StarRow } from "./star-row";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

// Past this many characters, a review is clamped with "Read more" instead
// of running the page on indefinitely. A one-word review stays small; this
// component never forces a minimum height.
const CLAMP_THRESHOLD = 280;

export function ReviewCard({
  review,
  highlighted = false,
}: {
  review: Review;
  highlighted?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.comment.length > CLAMP_THRESHOLD;

  return (
    <article className={highlighted ? "rounded-xl bg-field px-5 py-5" : "py-5"}>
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
          className="hover-leaf-text press-feedback mt-1 text-sm font-medium text-leaf outline-none"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </article>
  );
}
