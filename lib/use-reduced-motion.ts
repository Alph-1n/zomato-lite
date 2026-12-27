"use client";

import { useEffect, useState } from "react";

// Ships with every animation that touches movement, per the reduced-motion
// rule: fewer and gentler, not zero. Components that read this skip the
// transform/entrance work and fall back to a plain, instant state change.
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const handleChange = () => setReduced(query.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  return reduced;
}
