import type { Metadata } from "next";
import { cache } from "react";
import { loadRestaurant } from "@/lib/restaurant";
import { parseViewParams } from "@/lib/view-params";
import { RestaurantView } from "./restaurant-view";
import type { RestaurantData, SortKey } from "@/lib/types";

type Params = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sort?: string; rating?: string }>;
};
type InitialStatus = "ready" | "not-found" | "server-error";

// cache() shares one result between generateMetadata and the page component
// within the same request, so a single page load only queries the database
// once, not twice.
const fetchInitial = cache(async (
  restaurantId: number,
  sort: SortKey,
  rating: number | null,
): Promise<{ status: InitialStatus; data: RestaurantData | null }> => {
  try {
    const data = await loadRestaurant(restaurantId, sort, rating);
    if (data === null) return { status: "not-found", data: null };
    return { status: "ready", data };
  } catch (error) {
    console.error("Server-side restaurant load failed:", error);
    return { status: "server-error", data: null };
  }
});

// The first paint is rendered on the server with real data, in whatever
// sort/filter the URL already asks for - no network round trip, no loading
// skeleton flash, and a shared link with ?sort=highest looks right
// immediately instead of flashing the default view first.
async function resolveView(searchParams: Params["searchParams"]) {
  const query = await searchParams;
  // An invalid combination in the URL just falls back to the default view
  // server-side; the client re-validates the same way before it ever
  // writes one of its own.
  const parsed = parseViewParams(query.sort ?? null, query.rating ?? null);
  return { sort: parsed.ok ? parsed.sort : "newest", rating: parsed.ok ? parsed.rating : null };
}

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { id } = await params;
  const { sort, rating } = await resolveView(searchParams);
  const { data } = await fetchInitial(Number(id), sort, rating);
  return { title: data ? data.name : "Zomato Lite" };
}

export default async function Page({ params, searchParams }: Params) {
  const { id } = await params;
  const restaurantId = Number(id);
  const { sort, rating } = await resolveView(searchParams);

  const { status, data } = await fetchInitial(restaurantId, sort, rating);

  return (
    <RestaurantView
      restaurantId={restaurantId}
      initialData={data}
      initialStatus={status}
      initialSort={sort}
      initialRating={rating}
    />
  );
}
