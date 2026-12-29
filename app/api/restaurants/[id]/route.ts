import { NextResponse } from "next/server";
import { loadRestaurantDetail } from "@/lib/restaurant";
import { parseReviewParams } from "@/lib/view-params";

// GET /api/restaurants/[id]?sort=&rating=
//
// Parses and validates the request, then hands off to loadRestaurantDetail
// for the actual data - the same function the restaurant page's server
// component calls directly for its first paint, so there is exactly one
// place that decides what a restaurant's page looks like.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  const { searchParams } = new URL(request.url);
  const parsed = parseReviewParams(searchParams.get("sort"), searchParams.get("rating"));

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const data = await loadRestaurantDetail(restaurantId, parsed.sort, parsed.rating);

    if (data === null) {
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
