import Link from "next/link";
import { StarRow } from "./star-row";
import type { RestaurantSummary } from "@/lib/types";

// One row on the homepage's list - exactly what a visitor needs to decide
// whether to tap in: name, cuisine, area, and the same average/count the
// detail page shows, printed here rather than computed here.
export function RestaurantCard({ restaurant }: { restaurant: RestaurantSummary }) {
  return (
    <Link
      href={`/restaurant/${restaurant.id}`}
      className="hover-field press-feedback-simple flex items-center justify-between gap-4 rounded-2xl border border-edge/25 bg-surface px-5 py-4 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-leaf"
    >
      <div>
        <h2 className="font-display text-lg font-semibold text-ink">{restaurant.name}</h2>
        <p className="mt-0.5 text-sm text-muted">
          {restaurant.cuisine} · {restaurant.area}
        </p>
      </div>

      <div className="shrink-0 text-right">
        {restaurant.totalReviews > 0 && restaurant.averageRating !== null ? (
          <>
            <p className="font-display text-2xl font-semibold tabular-nums text-ink">
              {restaurant.averageRating}
            </p>
            <div className="mt-0.5 flex items-center justify-end gap-1.5">
              <StarRow value={Math.round(restaurant.averageRating)} size={12} />
              <span className="text-xs tabular-nums text-muted">
                {restaurant.totalReviews}
              </span>
            </div>
          </>
        ) : (
          <p className="text-xs text-muted">No reviews yet</p>
        )}
      </div>
    </Link>
  );
}
