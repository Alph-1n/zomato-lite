import { NextResponse } from "next/server";
import { loadRestaurant } from "@/lib/restaurant";
import { parseViewParams } from "@/lib/view-params";

// GET /api/restaurants/[id]?sort=&rating=
//
// Parses and validates the request, then hands off to loadRestaurant for
// the actual SQL - the same function the restaurant page's server
// component calls directly for its first paint, so there is exactly one
// place that decides what a restaurant's data looks like.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  const { searchParams } = new URL(request.url);
  const parsed = parseViewParams(searchParams.get("sort"), searchParams.get("rating"));

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const data = await loadRestaurant(restaurantId, parsed.sort, parsed.rating);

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
