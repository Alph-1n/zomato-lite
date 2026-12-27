"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { StitchBand } from "@/app/components/stitch-band";
import { RatingSummary } from "@/app/components/rating-summary";
import { RatingBreakdown } from "@/app/components/rating-breakdown";
import { SortSelect } from "@/app/components/sort-select";
import { ReviewCard } from "@/app/components/review-card";
import { ReviewComposer } from "@/app/components/review-composer";
import { RestaurantSkeleton } from "@/app/components/restaurant-skeleton";
import { HollySprig } from "@/app/components/holly-sprig";
import { parseViewParams } from "@/lib/view-params";
import type { RestaurantData, SortKey } from "@/lib/types";

type Status = "loading" | "ready" | "not-found" | "server-error";

export function RestaurantView({
  restaurantId,
  initialData,
  initialStatus,
  initialSort,
  initialRating,
}: {
  restaurantId: number;
  initialData: RestaurantData | null;
  initialStatus: "ready" | "not-found" | "server-error";
  initialSort: SortKey;
  initialRating: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Sort and filter live in the URL, not in component state, so a shared
  // link opens on the right view and the browser's Back button genuinely
  // steps back through them.
  const { sort, ratingFilter } = useMemo(() => {
    const parsed = parseViewParams(searchParams.get("sort"), searchParams.get("rating"));
    if (!parsed.ok) return { sort: "newest" as SortKey, ratingFilter: null };
    return { sort: parsed.sort, ratingFilter: parsed.rating };
  }, [searchParams]);

  // The server already fetched the view matching the URL it was asked for,
  // so the very first render shows real content - no skeleton flash on a
  // normal page load.
  const [data, setData] = useState<RestaurantData | null>(initialData);
  const [status, setStatus] = useState<Status>(initialStatus);

  // True for ~900ms right after a review posts - the window during which
  // the rating summary, breakdown bars, cloth and the two moved review
  // cards are allowed their one showpiece animation.
  const [justPosted, setJustPosted] = useState(false);

  // Read synchronously (not from state) so it is correct on the very first
  // render - StitchBand needs this exact value, before any effect has had
  // a chance to run, to know whether to let its newest flower animate in.
  const arrivedFromPost = searchParams.get("posted") === "1";

  // True for a few seconds after that arrival. The standalone /review page
  // has no on-page "Thanks" card of its own (it navigates away before one
  // could show), so this gives that flow the same acknowledgment the
  // inline composer gets, instead of a silent landing.
  const [showArrivalBanner, setShowArrivalBanner] = useState(false);

  // True briefly after a post resets an active filter/sort, so that reset
  // is explained rather than looking like the filter cleared itself.
  const [showResetNotice, setShowResetNotice] = useState(false);

  // Runs once, only to catch a one-time arrival signal in the URL - must
  // not re-fire on the URL changes this same effect (or any later sort/
  // filter change) goes on to make.
  useEffect(() => {
    if (!arrivedFromPost) return;
    setShowArrivalBanner(true);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("posted");
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
    const timer = window.setTimeout(() => setShowArrivalBanner(false), 4000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDefaultView = sort === "newest" && ratingFilter === null;

  const load = useCallback(
    async (
      currentSort: SortKey,
      currentRating: number | null,
      opts?: { markPosted?: boolean },
    ) => {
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
          setJustPosted(false);
          return;
        }
        if (!response.ok) {
          setStatus("server-error");
          setJustPosted(false);
          return;
        }
        const body = (await response.json()) as RestaurantData;
        setData(body);
        setStatus("ready");
        if (opts?.markPosted) {
          setJustPosted(true);
          window.setTimeout(() => setJustPosted(false), 900);
        } else {
          setJustPosted(false);
        }
      } catch {
        setStatus("server-error");
        setJustPosted(false);
      }
    },
    [restaurantId],
  );

  // Set by handlePosted when resetting an active filter/sort also requires
  // a URL change - carries the "this fetch is the post-review one" flag
  // through to the effect that change triggers, so there is still exactly
  // one fetch, not two.
  const pendingMarkPosted = useRef(false);

  // The server already loaded the view matching the URL once. Skip the
  // very first effect run when nothing has changed since then, so a
  // normal page load does not immediately re-fetch data it already has.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (
        sort === initialSort &&
        ratingFilter === initialRating &&
        initialStatus !== "server-error"
      ) {
        return;
      }
    }
    const markPosted = pendingMarkPosted.current;
    pendingMarkPosted.current = false;
    load(sort, ratingFilter, { markPosted });
  }, [load, sort, ratingFilter, initialSort, initialRating, initialStatus]);

  function updateView(nextSort: SortKey, nextRating: number | null) {
    const params = new URLSearchParams();
    if (nextSort !== "newest") params.set("sort", nextSort);
    if (nextRating !== null) params.set("rating", String(nextRating));
    const query = params.toString();
    router.push(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  }

  function handlePosted() {
    // The new review has to be visible, so a stale filter or sort cannot
    // hide it. When that means resetting a filter or sort the visitor
    // chose, say so briefly rather than letting it look like it cleared
    // itself.
    if (isDefaultView) {
      load("newest", null, { markPosted: true });
    } else {
      setShowResetNotice(true);
      window.setTimeout(() => setShowResetNotice(false), 4000);
      pendingMarkPosted.current = true;
      updateView("newest", null);
    }
  }

  if (status === "loading" && !data) {
    return <RestaurantSkeleton />;
  }

  if (status === "not-found") {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24 text-center">
        <p className="text-[17px] text-ink">We could not find that restaurant.</p>
        <Link
          href="/"
          className="hover-leaf-text press-feedback-simple mt-4 inline-block text-sm font-medium text-leaf underline underline-offset-2"
        >
          ← All restaurants
        </Link>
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
          className="hover-leaf-text press-feedback-simple mt-4 text-sm font-medium text-leaf underline underline-offset-2 outline-none"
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
    <main className="mx-auto max-w-[1120px] px-6 py-10 lg:px-10 lg:py-14">
      <Link
        href="/"
        className="hover-leaf-text mb-6 inline-block text-sm text-muted underline underline-offset-2"
      >
        ← All restaurants
      </Link>

      {showArrivalBanner && (
        <p
          role="status"
          className="mb-6 rounded-xl bg-field px-5 py-3 text-[15px] font-medium text-leaf"
        >
          Thanks, your review is live.
        </p>
      )}

      <div className="restaurant-grid">
        <header style={{ gridArea: "header" }} className="rounded-2xl bg-field p-8">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-4xl font-semibold text-ink" style={{ lineHeight: 1.15 }}>
              {data.name}
            </h1>
            <HollySprig size={24} />
          </div>
          <p className="mt-1 text-[15px] text-muted">
            {data.cuisine} · {data.area}
          </p>
          <div className="mt-6">
            <StitchBand stitches={data.stitches} skipSeedingNewest={arrivedFromPost} />
            <p className="mt-2 text-[13px] text-muted">
              One flower per review, oldest to newest. More petals, higher rating.
            </p>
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
              onSelect={(r) => updateView(sort, r === ratingFilter ? null : r)}
              onClear={() => updateView(sort, null)}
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
              onSelect={(r) => updateView(sort, r === ratingFilter ? null : r)}
              onClear={() => updateView(sort, null)}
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
                <SortSelect value={sort} onChange={(next) => updateView(next, ratingFilter)} />
              </div>

              {showResetNotice && (
                <p role="status" className="mt-2 text-[13px] text-muted">
                  Showing all reviews, newest first, so your new one is visible.
                </p>
              )}

              {/* A quick, quiet dim while a sort or filter change is in
                  flight - feedback that something is updating, nothing more. */}
              <div
                style={{
                  transitionProperty: "opacity",
                  transitionDuration: "180ms",
                  transitionTimingFunction: "var(--ease-out)",
                  opacity: status === "loading" ? 0.5 : 1,
                }}
              >
                {showLatestHighlight && data.latestReview && (
                  <div className="mt-4">
                    <ReviewCard review={data.latestReview} highlighted animateIn={justPosted} />
                  </div>
                )}

                {noMatches ? (
                  <div className="mt-6 text-[15px] text-muted">
                    <p>No {ratingFilter}-star reviews yet.</p>
                    <button
                      type="button"
                      onClick={() => updateView(sort, null)}
                      className="hover-leaf-text press-feedback-simple mt-2 font-medium text-leaf underline underline-offset-2 outline-none"
                    >
                      Show all reviews
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 divide-y divide-edge/15">
                    {data.reviews.map((review, index) => (
                      <ReviewCard
                        key={review.id}
                        review={review}
                        animateIn={justPosted && index === 0}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <p className="col-span-full text-center text-sm text-muted">
          <Link href={`/review/${restaurantId}`} className="hover-leaf-text underline underline-offset-2">
            Open the review form as its own page
          </Link>
        </p>
      </div>
    </main>
  );
}
