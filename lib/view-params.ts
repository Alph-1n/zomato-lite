import type { PriceLevel, ReviewSortKey, SortKey } from "@/lib/types";
import type { ListFilters } from "@/lib/restaurant";

const SORT_KEYS: readonly SortKey[] = ["recommended", "highest", "most-reviewed", "price-low"];
const REVIEW_SORT_KEYS: readonly ReviewSortKey[] = ["newest", "oldest", "highest", "lowest"];
const MIN_RATING_OPTIONS = [4.5, 4, 3.5, 3];

export function isSortKey(value: string): value is SortKey {
  return (SORT_KEYS as readonly string[]).includes(value);
}

export function isReviewSortKey(value: string): value is ReviewSortKey {
  return (REVIEW_SORT_KEYS as readonly string[]).includes(value);
}

function splitParam(value: string | null): string[] {
  if (value === null || value.trim().length === 0) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
}

export type ParsedListParams = { ok: true; filters: ListFilters } | { ok: false; error: string };

// Turns raw homepage query-string values into a validated ListFilters.
// Every value lives in the URL, so a shared link (or the Back button)
// reproduces the exact same filtered, sorted view.
export function parseListParams(params: URLSearchParams): ParsedListParams {
  const sortParam = params.get("sort");
  if (sortParam !== null && !isSortKey(sortParam)) {
    return { ok: false, error: "sort must be one of: recommended, highest, most-reviewed, price-low." };
  }
  const sort: SortKey = sortParam === null ? "recommended" : sortParam;

  const priceValues = splitParam(params.get("price"));
  const price: PriceLevel[] = [];
  for (const v of priceValues) {
    const n = Number(v);
    if (n !== 1 && n !== 2 && n !== 3) {
      return { ok: false, error: "price must be one or more of: 1, 2, 3." };
    }
    price.push(n as PriceLevel);
  }

  const ratingParam = params.get("rating");
  let minRating: number | null = null;
  if (ratingParam !== null) {
    const n = Number(ratingParam);
    if (!MIN_RATING_OPTIONS.includes(n)) {
      return { ok: false, error: "rating must be one of: 3, 3.5, 4, 4.5." };
    }
    minRating = n;
  }

  const vegParam = params.get("veg");
  if (vegParam !== null && vegParam !== "1") {
    return { ok: false, error: "veg must be 1 if present." };
  }

  return {
    ok: true,
    filters: {
      cuisine: splitParam(params.get("cuisine")),
      price,
      minRating,
      vegOnly: vegParam === "1",
      area: splitParam(params.get("area")),
      search: params.get("q") ?? "",
      sort,
    },
  };
}

export function listFiltersToQuery(filters: ListFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.cuisine.length > 0) params.set("cuisine", filters.cuisine.join(","));
  if (filters.price.length > 0) params.set("price", filters.price.join(","));
  if (filters.minRating !== null) params.set("rating", String(filters.minRating));
  if (filters.vegOnly) params.set("veg", "1");
  if (filters.area.length > 0) params.set("area", filters.area.join(","));
  if (filters.search.trim().length > 0) params.set("q", filters.search.trim());
  if (filters.sort !== "recommended") params.set("sort", filters.sort);
  return params;
}

export function emptyFilters(): ListFilters {
  return { cuisine: [], price: [], minRating: null, vegOnly: false, area: [], search: "", sort: "recommended" };
}

export type ParsedReviewParams =
  | { ok: true; sort: ReviewSortKey; rating: number | null }
  | { ok: false; error: string };

// The restaurant page's own review sort/filter - same shape as before,
// renamed to avoid colliding with the homepage's much larger filter set.
export function parseReviewParams(
  sortParam: string | null,
  ratingParam: string | null,
): ParsedReviewParams {
  if (sortParam !== null && !isReviewSortKey(sortParam)) {
    return { ok: false, error: "sort must be one of: newest, oldest, highest, lowest." };
  }
  const sort: ReviewSortKey = sortParam === null ? "newest" : sortParam;

  if (ratingParam !== null) {
    const parsed = Number(ratingParam);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
      return { ok: false, error: "rating must be a whole number between 1 and 5." };
    }
    return { ok: true, sort, rating: parsed };
  }

  return { ok: true, sort, rating: null };
}
