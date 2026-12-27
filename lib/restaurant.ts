import { getSql } from "@/lib/db";
import type { RestaurantData, RestaurantSummary, SortKey } from "@/lib/types";

// The one place that turns (restaurantId, sort, rating) into a full
// RestaurantData. Both the API route and the restaurant page's server
// component call this directly - same SQL, same computed values, whether
// the request came in over HTTP or from inside the server.
//
// Everything here is computed fresh, every call, and stored nowhere:
//   averageRating   -> AVG(rating)
//   totalReviews    -> COUNT(*)
//   latestReview    -> newest by created_at
//   ratingBreakdown -> COUNT(*) per star value and its share of the total,
//                      both worked out in SQL
//   stitches        -> {id, rating} for the newest 48 reviews, oldest first

const MAX_POSTGRES_INT = 2147483647;

export function isValidRestaurantId(id: number): boolean {
  return (
    Number.isInteger(id) && id <= MAX_POSTGRES_INT && id >= -MAX_POSTGRES_INT - 1
  );
}

// The homepage's restaurant list - one row per restaurant, each with its
// average and count computed the same way the detail page computes them:
// fresh, from AVG() and COUNT(), never stored.
export async function listRestaurants(): Promise<RestaurantSummary[]> {
  const sql = getSql();

  const rows = await sql`
    SELECT
      r.id,
      r.name,
      r.cuisine,
      r.area,
      AVG(rv.rating) AS average_rating,
      COUNT(rv.id)::int AS total_reviews
    FROM restaurants r
    LEFT JOIN reviews rv ON rv.restaurant_id = r.id
    GROUP BY r.id, r.name, r.cuisine, r.area
    ORDER BY r.id ASC
  `;

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    cuisine: row.cuisine,
    area: row.area,
    averageRating:
      row.average_rating === null
        ? null
        : Math.round(Number(row.average_rating) * 10) / 10,
    totalReviews: row.total_reviews,
  }));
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

export async function loadRestaurant(
  restaurantId: number,
  sort: SortKey,
  ratingFilter: number | null,
): Promise<RestaurantData | null> {
  if (!isValidRestaurantId(restaurantId)) {
    return null;
  }

  const sql = getSql();

  const restaurants = await sql`
    SELECT id, name, cuisine, area
    FROM restaurants
    WHERE id = ${restaurantId}
  `;

  if (restaurants.length === 0) {
    return null;
  }

  const restaurant = restaurants[0];
  const isDefaultView = sort === "newest" && ratingFilter === null;

  // None of these five queries depends on another's result, so they run as
  // one batch of parallel round trips to Neon instead of five in sequence -
  // the restaurant audit found this waiting unnecessarily on every load.
  const [totals, latestRows, breakdownRows, stitchRows, matchingRows] = await Promise.all([
    // Always unfiltered: describes every review, whatever sort or rating
    // filter was asked for.
    sql`
      SELECT AVG(rating) AS average_rating, COUNT(*) AS total_reviews
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
    `,
    sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      ORDER BY created_at DESC, id DESC
      LIMIT 1
    `,
    // Five rows, one per star value, with a count and a share of the total -
    // both worked out in SQL. generate_series supplies all five rows even
    // for a rating nobody has given, so that one always shows count 0.
    sql`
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
    `,
    // The newest 48 reviews, oldest first - the order the cloth is stitched
    // in, left to right.
    sql`
      SELECT id, rating FROM (
        SELECT id, rating, created_at
        FROM reviews
        WHERE restaurant_id = ${restaurantId}
        ORDER BY created_at DESC, id DESC
        LIMIT 48
      ) newest_first
      ORDER BY created_at ASC, id ASC
    `,
    fetchReviews(sql, restaurantId, sort, ratingFilter),
  ]);

  const toReview = (row: (typeof matchingRows)[number]) => ({
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  });

  const latestReview = latestRows.length > 0 ? toReview(latestRows[0]) : null;

  // Default view: the latest review is shown separately, so it is left out
  // of the list beneath it.
  // Filtered or sorted view: every matching review, including the latest
  // one, since the page hides the separate highlight whenever a filter or
  // non-default sort is active.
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

  return {
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating,
    totalReviews,
    latestReview,
    reviews,
    ratingBreakdown: breakdownRows.map((row) => ({
      rating: row.rating,
      count: row.count,
      share: row.share,
    })),
    stitches: stitchRows.map((row) => ({ id: row.id, rating: row.rating })),
  };
}
