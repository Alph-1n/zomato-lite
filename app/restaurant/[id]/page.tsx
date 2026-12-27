import type { Metadata } from "next";
import { cache } from "react";
import { loadRestaurant } from "@/lib/restaurant";
import { RestaurantView } from "./restaurant-view";
import type { RestaurantData } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };
type InitialStatus = "ready" | "not-found" | "server-error";

// cache() shares one result between generateMetadata and the page component
// within the same request, so a single page load only queries the database
// once, not twice.
const fetchInitial = cache(async (
  restaurantId: number,
): Promise<{ status: InitialStatus; data: RestaurantData | null }> => {
  try {
    const data = await loadRestaurant(restaurantId, "newest", null);
    if (data === null) return { status: "not-found", data: null };
    return { status: "ready", data };
  } catch (error) {
    console.error("Server-side restaurant load failed:", error);
    return { status: "server-error", data: null };
  }
});

// The first paint is rendered on the server with real data - no network
// round trip, no loading skeleton flash. Every sort, filter, or retry after
// that still goes through the client-side fetch to /api/restaurants/[id],
// exactly like the rest of this app.
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const { data } = await fetchInitial(Number(id));
  return { title: data ? data.name : "Zomato Lite" };
}

export default async function Page({ params }: Params) {
  const { id } = await params;
  const restaurantId = Number(id);
  const { status, data } = await fetchInitial(restaurantId);

  return (
    <RestaurantView
      restaurantId={restaurantId}
      initialStatus={status}
      initialData={data}
    />
  );
}
