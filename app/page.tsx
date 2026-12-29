import type { Metadata } from "next";
import { listRestaurants } from "@/lib/restaurant";
import { parseListParams } from "@/lib/view-params";
import { HomeView } from "@/app/components/home-view";

export const metadata: Metadata = {
  title: "Zomato Lite - Restaurants in Ludhiana",
};

// Every visit computes fresh averages, counts and facet totals - nothing
// about this list is baked in at build time.
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") params.set(key, value);
  }

  const parsed = parseListParams(params);
  const filters = parsed.ok
    ? parsed.filters
    : { cuisine: [], price: [], minRating: null, vegOnly: false, area: [], search: "", sort: "recommended" as const };

  const data = await listRestaurants(filters);

  return <HomeView initialData={data} />;
}
