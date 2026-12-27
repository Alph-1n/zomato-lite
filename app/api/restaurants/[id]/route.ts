import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

// GET /api/restaurants/[id]
//
// Returns the restaurant plus three values that are computed right now, on
// this request, and stored nowhere:
//
//   averageRating -> AVG(rating)
//   totalReviews  -> COUNT(*)
//   latestReview  -> newest by created_at
//
// The response is shaped like the screen that consumes it: name, big rating,
// the latest review, then the older ones. The frontend has nothing left to
// work out.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  try {
    const sql = getSql();

    const restaurants = await sql`
      SELECT id, name, cuisine, area
      FROM restaurants
      WHERE id = ${restaurantId}
    `;

    if (restaurants.length === 0) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    const restaurant = restaurants[0];

    // The entire intelligence of this product, in two queries.
    const totals = await sql`
      SELECT AVG(rating) AS average_rating, COUNT(*) AS total_reviews
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
    `;

    const rows = await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      ORDER BY created_at DESC, id DESC
    `;

    const totalReviews = Number(totals[0].total_reviews);

    // AVG comes back from Postgres as a precise decimal string. Rounding to
    // one place happens here, in the backend, so the frontend receives a
    // finished number and never does arithmetic.
    const averageRating =
      totals[0].average_rating === null
        ? null
        : Math.round(Number(totals[0].average_rating) * 10) / 10;

    const reviews = rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.created_at,
    }));

    // Newest first, so the first row is the latest review. The rest of the
    // list excludes it, because the page shows it separately and should not
    // print the same review twice.
    //
    // When there are no reviews at all:
    //   averageRating is null, not 0 — zero is a real-looking rating that
    //     would render as "0.0" and read as "everybody hated it". null says
    //     "we do not know yet", which is the actual truth.
    //   totalReviews is 0, not null — counting nothing genuinely gives zero.
    //   reviews is [], not null — the screen loops over this list, and an
    //     empty list loops zero times with no special case. null would crash.
    //   latestReview is null — there is no newest of nothing.
    return NextResponse.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating,
      totalReviews,
      latestReview: reviews[0] ?? null,
      reviews: reviews.slice(1),
    });
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return NextResponse.json(
      { error: "Something went wrong loading the restaurant." },
      { status: 500 },
    );
  }
}
