import type { Metadata } from "next";
import { listRestaurants } from "@/lib/restaurant";
import { RestaurantCard } from "@/app/components/restaurant-card";
import { HollySprig } from "@/app/components/holly-sprig";

export const metadata: Metadata = {
  title: "Zomato Lite",
};

// Without this, Next.js statically generates this page at build time and
// bakes in whatever averages and counts existed then - the same mistake
// the rest of this app goes out of its way to avoid. Every visit computes
// these numbers fresh.
export const dynamic = "force-dynamic";

// The home screen: a list of restaurants, each with its real average and
// review count, same as any restaurant-discovery app's front door. Tapping
// one goes to its own page - nothing here is computed, just fetched and
// printed.
export default async function Home() {
  const restaurants = await listRestaurants();

  return (
    <main className="mx-auto max-w-[640px] px-6 py-12 sm:py-16">
      <div className="flex items-center gap-2">
        <h1 className="font-display text-3xl font-semibold text-ink" style={{ lineHeight: 1.15 }}>
          Restaurants in Ludhiana
        </h1>
        <HollySprig size={26} />
      </div>
      <p className="mt-1 text-[15px] text-muted">
        {restaurants.length} place{restaurants.length === 1 ? "" : "s"} · happy holidays from
        everyone at Zomato Lite
      </p>

      <div className="mt-8 flex flex-col gap-3">
        {restaurants.map((restaurant) => (
          <RestaurantCard key={restaurant.id} restaurant={restaurant} />
        ))}
      </div>
    </main>
  );
}
