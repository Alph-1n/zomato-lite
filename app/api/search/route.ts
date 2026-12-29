import { NextResponse } from "next/server";
import { searchSuggestions } from "@/lib/restaurant";

// GET /api/search?q=
//
// Restaurant and dish name matches for the search box's live suggestions.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  try {
    const results = await searchSuggestions(q);
    return NextResponse.json({ results });
  } catch (error) {
    console.error("GET /api/search failed:", error);
    return NextResponse.json({ error: "Something went wrong searching." }, { status: 500 });
  }
}
