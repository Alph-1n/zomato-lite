import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

// GET /api/restaurants/[id]
//
// Everything a screen could need is computed here, fresh, on every request,
// and stored nowhere:
//
//   averageRating   -> AVG(rating)
//   totalReviews    -> COUNT(*)
//   latestReview    -> newest by created_at
//   ratingBreakdown -> COUNT(*) per star value, and each one's share of the
//                      total as a whole-number percentage - both computed in
//                      SQL, not added up in JavaScript
//   stitches        -> {id, rating} for the newest 48 reviews, oldest first -
//                      the data the phulkari cloth band is drawn from
//
// averageRating, totalReviews, ratingBreakdown and stitches always describe
// EVERY review for this restaurant, never only the filtered/sorted ones -
// only the `reviews` list itself changes shape with ?sort and ?rating.

const MAX_POSTGRES_INT = 2147483647;

type SortKey = "newest" | "oldest" | "highest" | "lowest";
const SORT_KEYS: readonly SortKey[] = ["newest", "oldest", "highest", "lowest"];

function isSortKey(value: string): value is SortKey {
  return (SORT_KEYS as readonly string[]).includes(value);
}

// A fixed list of queries, one per sort key, with the rating filter either
// present or absent. The sort value chooses which literal query runs; it is
// never concatenated into SQL text.
async function fetchReviews(
  sql: ReturnType<typeof getSql>,
  restaurantId: number,
  sort: SortKey,
  ratingFilter: number | null,
) {
  if (ratingFilter !== null) {
    switch (sort) {
      case "oldest":
        return sql`
          SELECT id, rating, comment, created_at FROM reviews
          WHERE restaurant_id = ${restaurantId} AND rating = ${ratingFilter}
          ORDER BY created_at ASC, id ASC
        `;
      case "highest":
        return sql`
          SELECT id, rating, comment, created_at FROM reviews
          WHERE restaurant_id = ${restaurantId} AND rating = ${ratingFilter}
          ORDER BY rating DESC, created_at DESC, id DESC
        `;
      case "lowest":
        return sql`
          SELECT id, rating, comment, created_at FROM reviews
          WHERE restaurant_id = ${restaurantId} AND rating = ${ratingFilter}
          ORDER BY rating ASC, created_at DESC, id DESC
        `;
      case "newest":
      default:
        return sql`
          SELECT id, rating, comment, created_at FROM reviews
          WHERE restaurant_id = ${restaurantId} AND rating = ${ratingFilter}
          ORDER BY created_at DESC, id DESC
        `;
    }
  }

  switch (sort) {
    case "oldest":
      return sql`
        SELECT id, rating, comment, created_at FROM reviews
        WHERE restaurant_id = ${restaurantId}
        ORDER BY created_at ASC, id ASC
      `;
    case "highest":
      return sql`
        SELECT id, rating, comment, created_at FROM reviews
        WHERE restaurant_id = ${restaurantId}
        ORDER BY rating DESC, created_at DESC, id DESC
      `;
    case "lowest":
      return sql`
        SELECT id, rating, comment, created_at FROM reviews
        WHERE restaurant_id = ${restaurantId}
        ORDER BY rating ASC, created_at DESC, id DESC
      `;
    case "newest":
    default:
      return sql`
        SELECT id, rating, comment, created_at FROM reviews
        WHERE restaurant_id = ${restaurantId}
        ORDER BY created_at DESC, id DESC
      `;
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (
    !Number.isInteger(restaurantId) ||
    restaurantId > MAX_POSTGRES_INT ||
    restaurantId < -MAX_POSTGRES_INT - 1
  ) {
    // Too large (or not a whole number) to be a real id. This is a missing
    // restaurant, not a server fault, so it is a 404, never a 500.
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);

  const sortParam = searchParams.get("sort");
  const sort: SortKey = sortParam === null ? "newest" : (sortParam as SortKey);
  if (sortParam !== null && !isSortKey(sortParam)) {
    return NextResponse.json(
      { error: "sort must be one of: newest, oldest, highest, lowest." },
      { status: 400 },
    );
  }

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

  const isDefaultView = sort === "newest" && ratingFilter === null;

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

    // Always unfiltered: these describe every review, whatever ?sort or
    // ?rating were asked for.
    const totals = await sql`
      SELECT AVG(rating) AS average_rating, COUNT(*) AS total_reviews
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
    `;

    const latestRows = await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      ORDER BY created_at DESC, id DESC
      LIMIT 1
    `;

    // Five rows, one per star value, with a count and a share of the total -
    // both worked out in SQL. generate_series supplies all five rows even
    // for a rating nobody has given, so that one always shows count 0.
    const breakdownRows = await sql`
      WITH totals AS (
        SELECT COUNT(*)::float AS total
        FROM reviews
        WHERE restaurant_id = ${restaurantId}
      )
      SELECT
        s.rating AS rating,
        COUNT(r.id)::int AS count,
        COALESCE(
          ROUND(COUNT(r.id) * 100.0 / NULLIF((SELECT total FROM totals), 0)),
          0
        )::int AS share
      FROM generate_series(5, 1, -1) AS s(rating)
      LEFT JOIN reviews r
        ON r.restaurant_id = ${restaurantId} AND r.rating = s.rating
      GROUP BY s.rating
      ORDER BY s.rating DESC
    `;

    // The newest 48 reviews, oldest first - the order the cloth is stitched
    // in, left to right.
    const stitchRows = await sql`
      SELECT id, rating FROM (
        SELECT id, rating, created_at
        FROM reviews
        WHERE restaurant_id = ${restaurantId}
        ORDER BY created_at DESC, id DESC
        LIMIT 48
      ) newest_first
      ORDER BY created_at ASC, id ASC
    `;

    const matchingRows = await fetchReviews(sql, restaurantId, sort, ratingFilter);

    const toReview = (row: (typeof matchingRows)[number]) => ({
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.created_at,
    });

    const latestReview = latestRows.length > 0 ? toReview(latestRows[0]) : null;

    // Default view: the latest review is shown separately, so it is left out
    // of the list beneath it, exactly as before.
    // Filtered or sorted view: the brief asks for every matching review,
    // including the latest one, since the page hides the separate highlight
    // whenever a filter or non-default sort is active.
    const reviews = matchingRows
      .map(toReview)
      .filter((review) => !(isDefaultView && review.id === latestReview?.id));

    const totalReviews = Number(totals[0].total_reviews);

    // AVG comes back from Postgres as a precise decimal string. Rounding to
    // one place happens here, in the backend, so the frontend receives a
    // finished number and never does arithmetic.
    const averageRating =
      totals[0].average_rating === null
        ? null
        : Math.round(Number(totals[0].average_rating) * 10) / 10;

    const ratingBreakdown = breakdownRows.map((row) => ({
      rating: row.rating,
      count: row.count,
      share: row.share,
    }));

    const stitches = stitchRows.map((row) => ({
      id: row.id,
      rating: row.rating,
    }));

    return NextResponse.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating,
      totalReviews,
      latestReview,
      reviews,
      ratingBreakdown,
      stitches,
    });
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return NextResponse.json(
      { error: "Something went wrong loading the restaurant." },
      { status: 500 },
    );
  }
}
