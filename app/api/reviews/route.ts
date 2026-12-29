import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

// POST /api/reviews
//
// In:  { "restaurantId": 1, "rating": 4, "comment": "Good, but slow service", "authorName": "Priya" }
// Out: { "success": true, "reviewId": 104 }           201
//      { "error": "<plain English reason>" }          400
//
// Every check here is repeated from the user interface on purpose. The screen
// cannot be trusted, because anyone can send a request straight to this
// address without ever opening the app.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "The request body must be valid JSON." },
      { status: 400 },
    );
  }

  const { restaurantId, rating, comment, authorName } = (body ?? {}) as {
    restaurantId?: unknown;
    rating?: unknown;
    comment?: unknown;
    authorName?: unknown;
  };

  // Check 1 — rating is a whole number from 1 to 5.
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 },
    );
  }

  // Check 2 — comment is not empty once whitespace is trimmed off.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json(
      { error: "Comment cannot be empty." },
      { status: 400 },
    );
  }

  // Check 3 — an optional name, trimmed, capped at a sane length.
  if (authorName !== undefined && authorName !== null && typeof authorName !== "string") {
    return NextResponse.json({ error: "Name must be text." }, { status: 400 });
  }
  const trimmedName = typeof authorName === "string" ? authorName.trim() : "";
  if (trimmedName.length > 80) {
    return NextResponse.json({ error: "Name must be 80 characters or fewer." }, { status: 400 });
  }

  // Check 4 — the restaurant actually exists. This one needs the database.
  if (typeof restaurantId !== "number" || !Number.isInteger(restaurantId)) {
    return NextResponse.json(
      { error: "restaurantId must be a whole number." },
      { status: 400 },
    );
  }

  try {
    const sql = getSql();

    const found = await sql`
      SELECT id FROM restaurants WHERE id = ${restaurantId}
    `;

    if (found.length === 0) {
      return NextResponse.json(
        { error: `Restaurant ${restaurantId} does not exist.` },
        { status: 400 },
      );
    }

    // All checks passed. Write exactly one row, and nothing else.
    // No average is updated anywhere, because no average is stored anywhere.
    const inserted = await sql`
      INSERT INTO reviews (restaurant_id, rating, comment, author_name)
      VALUES (${restaurantId}, ${rating}, ${comment.trim()}, ${trimmedName.length > 0 ? trimmedName : null})
      RETURNING id
    `;

    return NextResponse.json(
      { success: true, reviewId: inserted[0].id },
      { status: 201 },
    );
  } catch (error) {
    // A 500 means we broke, not the caller.
    console.error("POST /api/reviews failed:", error);
    return NextResponse.json(
      { error: "Something went wrong saving the review." },
      { status: 500 },
    );
  }
}
