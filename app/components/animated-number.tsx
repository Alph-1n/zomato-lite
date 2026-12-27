"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

// Rolls the displayed number from whatever it last showed to the new value
// handed to it. Both ends of the roll are real numbers the backend
// computed - this only tweens the frames in between, it never shows a
// guessed or optimistic number before the server confirms one.
export function AnimatedNumber({
  value,
  duration = 700,
}: {
  value: number;
  duration?: number;
}) {
  const [display, setDisplay] = useState(value);
  const previousValue = useRef(value);
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const from = previousValue.current;
    const to = value;
    if (from === to) return;

    if (reduceMotion) {
      // Fewer and gentler, not zero: the digits change instantly, but a
      // brief fade still marks that something changed.
      setDisplay(to);
      previousValue.current = to;
      spanRef.current?.animate([{ opacity: 0.3 }, { opacity: 1 }], {
        duration: 150,
        easing: "ease",
      });
      return;
    }

    let frame: number;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = Math.min(1, (now - start) / duration);
      // A strong ease-out, matching the rest of the page's motion.
      const eased = 1 - Math.pow(1 - elapsed, 4);
      setDisplay(Math.round((from + (to - from) * eased) * 10) / 10);

      if (elapsed < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        previousValue.current = to;
      }
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reduceMotion]);

  return <span ref={spanRef}>{display}</span>;
}
