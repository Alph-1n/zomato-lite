import { NextResponse } from "next/server";
import { listRestaurants } from "@/lib/restaurant";
import { parseListParams } from "@/lib/view-params";

// GET /api/restaurants?cuisine=&price=&rating=&veg=&area=&q=&sort=
//
// The one place that turns the homepage's URL state into a filtered,
// sorted list plus facet counts - the same function the homepage's server
// component calls directly for its first paint.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = parseListParams(searchParams);

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const data = await listRestaurants(parsed.filters);
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/restaurants failed:", error);
    return NextResponse.json(
      { error: "Something went wrong loading restaurants." },
      { status: 500 },
    );
  }
}
