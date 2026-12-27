import type { SortKey } from "@/lib/types";

const SORT_KEYS: readonly SortKey[] = ["newest", "oldest", "highest", "lowest"];

export function isSortKey(value: string): value is SortKey {
  return (SORT_KEYS as readonly string[]).includes(value);
}

export type ParsedViewParams =
  | { ok: true; sort: SortKey; rating: number | null }
  | { ok: false; error: string };

// The one place that turns raw ?sort= and ?rating= strings into validated
// values - used by the API route (which must reject anything else with a
// 400), the server page (for the first paint of a shared/bookmarked URL),
// and the client view (for building its own fetch and its own address bar).
export function parseViewParams(
  sortParam: string | null,
  ratingParam: string | null,
): ParsedViewParams {
  if (sortParam !== null && !isSortKey(sortParam)) {
    return { ok: false, error: "sort must be one of: newest, oldest, highest, lowest." };
  }
  const sort: SortKey = sortParam === null ? "newest" : sortParam;

  if (ratingParam !== null) {
    const parsed = Number(ratingParam);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
      return { ok: false, error: "rating must be a whole number between 1 and 5." };
    }
    return { ok: true, sort, rating: parsed };
  }

  return { ok: true, sort, rating: null };
}
