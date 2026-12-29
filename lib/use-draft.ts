"use client";

import { useEffect, useRef, useState } from "react";

// Keeps an in-progress form (a review, a dish rating) in sessionStorage so
// a refresh, an accidental back-navigation, or the phone call that
// interrupted "writing a review in under a minute" doesn't throw away what
// was already typed. Cleared explicitly once the form actually submits.
export function useFormDraft<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.sessionStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });

  // Skip persisting the very first render's value straight back to storage
  // - only writes triggered by an actual change should hit sessionStorage.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private browsing or a full quota just means no draft recovery -
      // not worth surfacing as an error for an optional convenience.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function clearDraft() {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Same as above - nothing to recover from or report.
    }
  }

  return [value, setValue, clearDraft] as const;
}
