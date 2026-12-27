import type { Metadata } from "next";
import { cache } from "react";
import { getSql } from "@/lib/db";
import { ReviewView } from "./review-view";

type Params = { params: Promise<{ restaurantId: string }> };

// cache() shares one result between generateMetadata and the page component
// within the same request, so a single page load only queries the database
// once, not twice.
const fetchName = cache(async (restaurantId: number): Promise<string | null> => {
  if (!Number.isInteger(restaurantId)) return null;
  try {
    const sql = getSql();
    const rows = await sql`SELECT name FROM restaurants WHERE id = ${restaurantId}`;
    return rows.length > 0 ? (rows[0].name as string) : null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { restaurantId } = await params;
  const name = await fetchName(Number(restaurantId));
  return { title: name ? `Review ${name}` : "Write a review" };
}

export default async function Page({ params }: Params) {
  const { restaurantId } = await params;
  const id = Number(restaurantId);
  const name = await fetchName(id);
  return <ReviewView restaurantId={id} restaurantName={name} />;
}
