"use client";

import { useRef } from "react";
import { PhulkariFlower } from "./phulkari-flower";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { Stitch } from "@/lib/types";

// The header's cloth: one flower per review, oldest to newest. This is a
// direct, honest rendering of the `stitches` field - not wallpaper. It has
// to stay true if the underlying reviews change, so it never does anything
// but map the data it was given.
//
// Purpose: feedback - a flower stitching in is the visible confirmation
// that a review was saved. Only a genuinely new flower animates; the ones
// already on the page when it first loads never do (no page-load
// sequence).
export function StitchBand({ stitches }: { stitches: Stitch[] }) {
  const seenIds = useRef<Set<number> | null>(null);
  const reduceMotion = usePrefersReducedMotion();

  if (seenIds.current === null) {
    seenIds.current = new Set(stitches.map((s) => s.id));
  }

  function registerFlower(id: number) {
    return (el: HTMLSpanElement | null) => {
      if (!el || seenIds.current!.has(id)) return;
      seenIds.current!.add(id);
      if (reduceMotion) return;
      el.animate(
        [
          { transform: "scale(0.5)", opacity: 0 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 400, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
    };
  }

  if (stitches.length === 0) {
    return (
      <div className="flex items-center gap-2">
        <PhulkariFlower rating={0} size={28} className="opacity-40" />
        <span className="text-sm text-muted">Nothing stitched yet</span>
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="img"
      aria-label={`${stitches.length} review${stitches.length === 1 ? "" : "s"} stitched into this restaurant's cloth, oldest to newest`}
    >
      {stitches.map((stitch) => (
        <span key={stitch.id} ref={registerFlower(stitch.id)} className="inline-flex">
          <PhulkariFlower rating={stitch.rating} size={22} />
        </span>
      ))}
    </div>
  );
}
