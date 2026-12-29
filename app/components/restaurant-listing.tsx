import Link from "next/link";
import { StarRow } from "@/app/components/star-row";
import { PhotoCarousel } from "@/app/components/photo-carousel";
import { VegMarkIcon } from "@/app/components/icons";
import { PRICE_LABEL } from "@/lib/types";
import { truncate } from "@/lib/format";
import type { RestaurantListing as RestaurantListingType } from "@/lib/types";

export function RestaurantListing({
  restaurant,
  priority = false,
}: {
  restaurant: RestaurantListingType;
  priority?: boolean;
}) {
  const href = `/restaurant/${restaurant.id}`;
  const extraDishes = restaurant.menuItemCount - restaurant.menuPreview.length;

  return (
    <article className="flex flex-col gap-4 py-7 sm:flex-row sm:gap-6">
      <div className="relative aspect-[4/3] w-full shrink-0 sm:h-[210px] sm:w-[280px]">
        <PhotoCarousel
          photos={restaurant.photos}
          href={href}
          sizes="(max-width: 640px) 100vw, 280px"
          priority={priority}
        />
      </div>

      <div className="min-w-0 flex-1">
        <Link href={href} className="hover-leaf-text restaurant-name text-ink">
          {restaurant.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-2">
          {restaurant.totalReviews > 0 && restaurant.averageRating !== null ? (
            <>
              <span className="text-[15px] font-semibold tabular-nums text-ink">
                {restaurant.averageRating}
              </span>
              <StarRow value={restaurant.starValue} size={14} />
              <Link
                href={`${href}#reviews`}
                className="hover-leaf-text text-[14px] tabular-nums text-muted underline-offset-2 hover:underline"
              >
                ({restaurant.totalReviews} review{restaurant.totalReviews === 1 ? "" : "s"})
              </Link>
            </>
          ) : (
            <span className="text-[14px] text-muted">No reviews yet</span>
          )}
        </div>

        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[14px] text-muted">
          <span>{restaurant.cuisine}</span>
          <span aria-hidden="true">·</span>
          {restaurant.priceLevel !== null && (
            <>
              <span>{PRICE_LABEL[restaurant.priceLevel]}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{restaurant.area}</span>
          {restaurant.vegetarian && (
            <span className="ml-1 inline-flex items-center gap-1 text-leaf">
              <VegMarkIcon size={12} /> Pure veg
            </span>
          )}
        </p>

        {restaurant.menuPreview.length > 0 && (
          <p className="mt-2 text-[14px] text-muted">
            <Link href={`${href}#menu`} className="hover-leaf-text font-medium text-ink">
              Menu:
            </Link>{" "}
            <Link href={`${href}#menu`} className="hover-leaf-text">
              {restaurant.menuPreview.join(", ")}
              {extraDishes > 0 ? ` +${extraDishes}` : ""}
            </Link>
          </p>
        )}

        {restaurant.reviewSnippets.length > 0 && (
          <div className="mt-2.5 flex flex-col gap-1">
            {restaurant.reviewSnippets.map((snippet, i) => (
              <p key={i} className="text-[14px] italic leading-snug text-muted">
                &ldquo;{truncate(snippet, 90)}&rdquo;
              </p>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
