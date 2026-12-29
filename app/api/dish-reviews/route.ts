import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

// POST /api/dish-reviews
//
// In:  { "menuItemId": 12, "rating": 5, "comment": "Great", "authorName": "Priya" }
// Out: { "success": true, "dishReviewId": 9 }          201
//      { "error": "<plain English reason>" }           400
//
// Mirrors /api/reviews: every check is repeated here even though the form
// already enforces them, because this endpoint is reachable directly.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request body must be valid JSON." }, { status: 400 });
  }

  const { menuItemId, rating, comment, authorName } = (body ?? {}) as {
    menuItemId?: unknown;
    rating?: unknown;
    comment?: unknown;
    authorName?: unknown;
  };

  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 },
    );
  }

  if (comment !== undefined && comment !== null && typeof comment !== "string") {
    return NextResponse.json({ error: "Comment must be text." }, { status: 400 });
  }
  const trimmedComment = typeof comment === "string" ? comment.trim() : "";

  if (authorName !== undefined && authorName !== null && typeof authorName !== "string") {
    return NextResponse.json({ error: "Name must be text." }, { status: 400 });
  }
  const trimmedName = typeof authorName === "string" ? authorName.trim() : "";
  if (trimmedName.length > 80) {
    return NextResponse.json({ error: "Name must be 80 characters or fewer." }, { status: 400 });
  }

  if (typeof menuItemId !== "number" || !Number.isInteger(menuItemId)) {
    return NextResponse.json({ error: "menuItemId must be a whole number." }, { status: 400 });
  }

  try {
    const sql = getSql();

    const found = await sql`SELECT id FROM menu_items WHERE id = ${menuItemId}`;
    if (found.length === 0) {
      return NextResponse.json({ error: `Dish ${menuItemId} does not exist.` }, { status: 400 });
    }

    const inserted = await sql`
      INSERT INTO dish_reviews (menu_item_id, rating, comment, author_name)
      VALUES (${menuItemId}, ${rating}, ${trimmedComment.length > 0 ? trimmedComment : null}, ${trimmedName.length > 0 ? trimmedName : null})
      RETURNING id
    `;

    return NextResponse.json({ success: true, dishReviewId: inserted[0].id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/dish-reviews failed:", error);
    return NextResponse.json(
      { error: "Something went wrong saving the dish rating." },
      { status: 500 },
    );
  }
}
