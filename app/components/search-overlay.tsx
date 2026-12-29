"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, CloseIcon } from "@/app/components/icons";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import type { SearchSuggestion } from "@/lib/types";

function highlight(text: string, query: string) {
  if (query.trim().length === 0) return text;
  const index = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (index === -1) return text;
  const end = index + query.trim().length;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-transparent font-semibold text-leaf">{text.slice(index, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export function SearchOverlay({
  mode,
  onClose,
}: {
  mode: "browse" | "review";
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchSuggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogFocus(dialogRef, onClose);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length === 0) {
      setResults([]);
      setActiveIndex(-1);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (cancelled || !res.ok) return;
        const body = (await res.json()) as { results: SearchSuggestion[] };
        const filtered =
          mode === "review" ? body.results.filter((r) => r.kind === "restaurant") : body.results;
        setResults(filtered);
        setActiveIndex(-1);
      } catch {
        // A failed suggestion fetch just leaves the list empty - not worth
        // a whole error state for a type-ahead.
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, mode]);

  function select(result: SearchSuggestion) {
    if (mode === "review") {
      if (result.kind === "restaurant") {
        router.push(`/restaurant/${result.id}?review=1#reviews`);
        onClose();
      }
      return;
    }
    if (result.kind === "restaurant") {
      router.push(`/restaurant/${result.id}`);
    } else {
      router.push(`/restaurant/${result.restaurantId}?dish=${result.id}#menu`);
    }
    onClose();
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        select(results[activeIndex]);
      } else if (mode === "browse" && query.trim().length > 0) {
        router.push(`/?q=${encodeURIComponent(query.trim())}`);
        onClose();
      }
    }
  }

  const placeholder =
    mode === "review" ? "Which restaurant did you visit?" : "Search restaurants, cuisines or dishes";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-20 sm:pt-28" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={mode === "review" ? "Which restaurant did you visit?" : "Search"}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] overflow-hidden rounded-2xl bg-surface shadow-xl"
      >
        <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
          <SearchIcon className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            className="w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="press-feedback-simple shrink-0 text-muted outline-none focus-visible:text-leaf"
          >
            <CloseIcon />
          </button>
        </div>

        {mode === "review" && (
          <p className="px-5 pt-3 text-sm text-muted">We&apos;ll take you straight to its review form.</p>
        )}

        <ul id="search-results" role="listbox" className="max-h-[360px] overflow-y-auto py-2">
          {results.map((result, index) => (
            <li key={`${result.kind}-${result.id}`} role="option" aria-selected={activeIndex === index}>
              <button
                type="button"
                onClick={() => select(result)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`hover-tint flex w-full items-center justify-between gap-3 px-5 py-3 text-left outline-none ${
                  activeIndex === index ? "bg-tint" : ""
                }`}
              >
                <span className="text-[15px] text-ink">{highlight(result.name, query)}</span>
                <span className="shrink-0 text-[14px] text-muted">
                  {result.kind === "restaurant" ? result.cuisine : result.restaurantName}
                </span>
              </button>
            </li>
          ))}
          {query.trim().length > 0 && results.length === 0 && (
            <li className="px-5 py-6 text-center text-sm text-muted">No matches for &ldquo;{query}&rdquo;</li>
          )}
          {mode === "browse" && query.trim().length > 0 && (
            <li className="hairline-top mt-1 pt-1">
              <button
                type="button"
                onClick={() => {
                  router.push(`/?q=${encodeURIComponent(query.trim())}`);
                  onClose();
                }}
                className="hover-tint flex w-full items-center gap-2 px-5 py-3 text-left text-[14px] font-medium text-leaf outline-none"
              >
                <SearchIcon size={16} />
                See all restaurants matching &ldquo;{query.trim()}&rdquo;
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
