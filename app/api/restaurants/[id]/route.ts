import { NextResponse } from "next/server";
import { loadRestaurant } from "@/lib/restaurant";
import type { SortKey } from "@/lib/types";

// GET /api/restaurants/[id]?sort=&rating=
//
// Parses and validates the request, then hands off to loadRestaurant for
// the actual SQL - the same function the restaurant page's server
// component calls directly for its first paint, so there is exactly one
// place that decides what a restaurant's data looks like.

const SORT_KEYS: readonly SortKey[] = ["newest", "oldest", "highest", "lowest"];

function isSortKey(value: string): value is SortKey {
  return (SORT_KEYS as readonly string[]).includes(value);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  const { searchParams } = new URL(request.url);

  const sortParam = searchParams.get("sort");
  if (sortParam !== null && !isSortKey(sortParam)) {
    return NextResponse.json(
      { error: "sort must be one of: newest, oldest, highest, lowest." },
      { status: 400 },
    );
  }
  const sort: SortKey = sortParam === null ? "newest" : sortParam;

  const ratingParam = searchParams.get("rating");
  let ratingFilter: number | null = null;
  if (ratingParam !== null) {
    const parsed = Number(ratingParam);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
      return NextResponse.json(
        { error: "rating must be a whole number between 1 and 5." },
        { status: 400 },
      );
    }
    ratingFilter = parsed;
  }

  try {
    const data = await loadRestaurant(restaurantId, sort, ratingFilter);

    if (data === null) {
      // Not a real id, or not an id that is even possible (too large, or
      // not a whole number) - either way, a missing restaurant, not a
      // server fault, so it is a 404, never a 500.
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return NextResponse.json(
      { error: "Something went wrong loading the restaurant." },
      { status: 500 },
    );
  }
}
