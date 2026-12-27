"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { StitchBand } from "@/app/components/stitch-band";
import { RatingSummary } from "@/app/components/rating-summary";
import { RatingBreakdown } from "@/app/components/rating-breakdown";
import { SortSelect } from "@/app/components/sort-select";
import { ReviewCard } from "@/app/components/review-card";
import { ReviewComposer } from "@/app/components/review-composer";
import { RestaurantSkeleton } from "@/app/components/restaurant-skeleton";
import type { RestaurantData, SortKey } from "@/lib/types";

type Status = "loading" | "ready" | "not-found" | "server-error";

export function RestaurantView({
  restaurantId,
  initialData,
  initialStatus,
}: {
  restaurantId: number;
  initialData: RestaurantData | null;
  initialStatus: "ready" | "not-found" | "server-error";
}) {
  // The server already fetched the default view before this component ever
  // mounted, so the very first render shows real content - no skeleton
  // flash on a normal page load. The skeleton is still used for sort,
  // filter, and retry requests made afterwards from the client.
  const [data, setData] = useState<RestaurantData | null>(initialData);
  const [status, setStatus] = useState<Status>(initialStatus);
  const [sort, setSort] = useState<SortKey>("newest");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);

  const isDefaultView = sort === "newest" && ratingFilter === null;

  const load = useCallback(
    async (currentSort: SortKey, currentRating: number | null) => {
      setStatus("loading");
      const params = new URLSearchParams();
      if (currentSort !== "newest") params.set("sort", currentSort);
      if (currentRating !== null) params.set("rating", String(currentRating));
      const query = params.toString();

      try {
        const response = await fetch(
          `/api/restaurants/${restaurantId}${query ? `?${query}` : ""}`,
        );
        if (response.status === 404) {
          setStatus("not-found");
          return;
        }
        if (!response.ok) {
          setStatus("server-error");
          return;
        }
        const body = (await response.json()) as RestaurantData;
        setData(body);
        setStatus("ready");
      } catch {
        setStatus("server-error");
      }
    },
    [restaurantId],
  );

  // The server already loaded the default view once. Skip the very first
  // effect run so a normal page load does not immediately re-fetch data it
  // already has; every later sort/filter change still fetches as usual.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (sort === "newest" && ratingFilter === null && initialStatus !== "server-error") {
        return;
      }
    }
    load(sort, ratingFilter);
  }, [load, sort, ratingFilter, initialStatus]);

  function handlePosted() {
    // The new review has to be visible, so a stale filter or sort cannot
    // hide it. Reset to the default view before fetching the fresh state.
    setSort("newest");
    setRatingFilter(null);
    load("newest", null);
  }

  if (status === "loading" && !data) {
    return <RestaurantSkeleton />;
  }

  if (status === "not-found") {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24 text-center">
        <p className="text-[17px] text-ink">We could not find that restaurant.</p>
      </main>
    );
  }

  if (status === "server-error" && !data) {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24 text-center">
        <p className="text-[17px] text-ink">Something went wrong loading this page.</p>
        <button
          type="button"
          onClick={() => load(sort, ratingFilter)}
          className="hover-leaf-text press-feedback mt-4 text-sm font-medium text-leaf underline underline-offset-2 outline-none"
        >
          Try again
        </button>
      </main>
    );
  }

  if (!data) {
    return <RestaurantSkeleton />;
  }

  const showLatestHighlight = isDefaultView && data.latestReview !== null;
  const noMatches = ratingFilter !== null && data.reviews.length === 0;

  return (
    <main className="restaurant-grid mx-auto max-w-[1120px] px-6 py-10 lg:px-10 lg:py-14">
      <header style={{ gridArea: "header" }} className="rounded-2xl bg-field p-8">
        <h1 className="font-display text-4xl font-semibold text-ink" style={{ lineHeight: 1.15 }}>
          {data.name}
        </h1>
        <p className="mt-1 text-[15px] text-muted">
          {data.cuisine} · {data.area}
        </p>
        <div className="mt-6">
          <StitchBand stitches={data.stitches} />
        </div>
      </header>

      {/* Desktop: rating and breakdown share one sticky left column. */}
      <div
        style={{ gridArea: "left" }}
        className="hidden flex-col gap-10 lg:flex lg:sticky lg:top-8 lg:self-start"
      >
        <RatingSummary averageRating={data.averageRating} totalReviews={data.totalReviews} />
        {data.totalReviews > 0 && (
          <RatingBreakdown
            breakdown={data.ratingBreakdown}
            selected={ratingFilter}
            onSelect={(r) => setRatingFilter(r === ratingFilter ? null : r)}
            onClear={() => setRatingFilter(null)}
          />
        )}
      </div>

      {/* Mobile: rating and breakdown appear separately, with the composer
          between them. */}
      <div style={{ gridArea: "rating" }} className="lg:hidden">
        <RatingSummary averageRating={data.averageRating} totalReviews={data.totalReviews} />
      </div>

      <div style={{ gridArea: "composer" }}>
        <ReviewComposer restaurantId={restaurantId} mode="inline" onPosted={handlePosted} />
      </div>

      <div style={{ gridArea: "breakdown" }} className="lg:hidden">
        {data.totalReviews > 0 && (
          <RatingBreakdown
            breakdown={data.ratingBreakdown}
            selected={ratingFilter}
            onSelect={(r) => setRatingFilter(r === ratingFilter ? null : r)}
            onClear={() => setRatingFilter(null)}
          />
        )}
      </div>

      <div style={{ gridArea: "reviews" }}>
        {data.totalReviews === 0 ? (
          <p className="text-[15px] text-muted">
            No reviews yet. Be the first to write one above.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-ink">Reviews</h2>
              <SortSelect value={sort} onChange={setSort} />
            </div>

            {showLatestHighlight && data.latestReview && (
              <div className="mt-4">
                <ReviewCard review={data.latestReview} highlighted />
              </div>
            )}

            {noMatches ? (
              <div className="mt-6 text-[15px] text-muted">
                <p>No {ratingFilter}-star reviews yet.</p>
                <button
                  type="button"
                  onClick={() => setRatingFilter(null)}
                  className="hover-leaf-text press-feedback mt-2 font-medium text-leaf underline underline-offset-2 outline-none"
                >
                  Show all reviews
                </button>
              </div>
            ) : (
              <div className="mt-2 divide-y divide-edge/15">
                {data.reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <p className="col-span-full text-center text-sm text-muted">
        <Link href={`/review/${restaurantId}`} className="hover-leaf-text underline underline-offset-2">
          Open the review form as its own page
        </Link>
      </p>
    </main>
  );
}
