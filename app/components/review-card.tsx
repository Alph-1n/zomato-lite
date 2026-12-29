"use client";

import { useState } from "react";
import { StarRow } from "@/app/components/star-row";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

// Past this many characters, a review is clamped with "Read more" instead
// of running the page on indefinitely. A one-word review stays small; this
// component never forces a minimum height.
const CLAMP_THRESHOLD = 280;

function highlight(text: string, query: string) {
  const q = query.trim();
  if (q.length === 0) return text;
  const index = text.toLowerCase().indexOf(q.toLowerCase());
  if (index === -1) return text;
  const end = index + q.length;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-tint font-semibold text-leaf">{text.slice(index, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export function ReviewCard({
  review,
  highlightQuery = "",
}: {
  review: Review;
  highlightQuery?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.comment.length > CLAMP_THRESHOLD;
  const displayName = review.authorName && review.authorName.trim().length > 0 ? review.authorName : "Guest";

  return (
    <article className="flex gap-3 py-5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tint text-[14px] font-semibold text-leaf">
        {displayName.charAt(0).toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="text-[14px] font-medium text-ink">{displayName}</span>
          <time className="shrink-0 text-[14px] tabular-nums text-muted" dateTime={review.createdAt}>
            {formatDate(review.createdAt)}
          </time>
        </div>
        <div className="mt-1">
          <StarRow value={review.rating} size={14} />
        </div>
        <p
          className={`mt-2 leading-relaxed text-ink [overflow-wrap:anywhere] text-[16px] ${
            isLong && !expanded ? "line-clamp-6" : ""
          }`}
        >
          {highlight(review.comment, highlightQuery)}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="hover-leaf-text press-feedback-simple mt-1 text-[14px] font-medium text-leaf outline-none"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>
    </article>
  );
}
