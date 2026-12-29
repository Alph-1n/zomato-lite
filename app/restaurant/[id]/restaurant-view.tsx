"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { RestaurantGallery } from "@/app/components/restaurant-gallery";
import { StickySectionNav } from "@/app/components/sticky-section-nav";
import { StarRow } from "@/app/components/star-row";
import { RatingSummary } from "@/app/components/rating-summary";
import { RatingBreakdown } from "@/app/components/rating-breakdown";
import { ReviewSortSelect } from "@/app/components/review-sort-select";
import { ReviewCard } from "@/app/components/review-card";
import { ReviewComposer } from "@/app/components/review-composer";
import { MenuSection } from "@/app/components/menu-section";
import { DishRail } from "@/app/components/dish-rail";
import { RestaurantSkeleton } from "@/app/components/restaurant-skeleton";
import { PhotoViewer } from "@/app/components/photo-viewer";
import { VegMarkIcon, SearchIcon } from "@/app/components/icons";
import { parseReviewParams } from "@/lib/view-params";
import { PRICE_LABEL } from "@/lib/types";
import type { RestaurantDetail, ReviewSortKey, TopDish } from "@/lib/types";

type Status = "loading" | "ready" | "not-found" | "server-error";

export function RestaurantView({
  restaurantId,
  initialData,
  initialStatus,
  initialSort,
  initialRating,
}: {
  restaurantId: number;
  initialData: RestaurantDetail | null;
  initialStatus: "ready" | "not-found" | "server-error";
  initialSort: ReviewSortKey;
  initialRating: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { sort, ratingFilter } = useMemo(() => {
    const parsed = parseReviewParams(searchParams.get("sort"), searchParams.get("rating"));
    if (!parsed.ok) return { sort: "newest" as ReviewSortKey, ratingFilter: null };
    return { sort: parsed.sort, ratingFilter: parsed.rating };
  }, [searchParams]);

  const [data, setData] = useState<RestaurantDetail | null>(initialData);
  const [status, setStatus] = useState<Status>(initialStatus);
  const [reviewSearch, setReviewSearch] = useState("");
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const highlightDishId = (() => {
    const raw = searchParams.get("dish");
    return raw ? Number(raw) : null;
  })();

  const [composerOpen, setComposerOpen] = useState(searchParams.get("review") === "1");
  const hasHandledReviewParam = useRef(false);

  useEffect(() => {
    if (hasHandledReviewParam.current) return;
    if (searchParams.get("review") !== "1") return;
    hasHandledReviewParam.current = true;
    setComposerOpen(true);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("review");
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}#reviews`, { scroll: false });
    document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(
    async (currentSort: ReviewSortKey, currentRating: number | null) => {
      setStatus("loading");
      const params = new URLSearchParams();
      if (currentSort !== "newest") params.set("sort", currentSort);
      if (currentRating !== null) params.set("rating", String(currentRating));
      const query = params.toString();

      try {
        const response = await fetch(`/api/restaurants/${restaurantId}${query ? `?${query}` : ""}`);
        if (response.status === 404) {
          setStatus("not-found");
          return;
        }
        if (!response.ok) {
          setStatus("server-error");
          return;
        }
        const body = (await response.json()) as RestaurantDetail;
        setData(body);
        setStatus("ready");
      } catch {
        setStatus("server-error");
      }
    },
    [restaurantId],
  );

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (sort === initialSort && ratingFilter === initialRating && initialStatus !== "server-error") {
        return;
      }
    }
    load(sort, ratingFilter);
  }, [load, sort, ratingFilter, initialSort, initialRating, initialStatus]);

  function updateView(nextSort: ReviewSortKey, nextRating: number | null) {
    const params = new URLSearchParams();
    if (nextSort !== "newest") params.set("sort", nextSort);
    if (nextRating !== null) params.set("rating", String(nextRating));
    const query = params.toString();
    router.push(`${pathname}${query ? `?${query}` : ""}#reviews`, { scroll: false });
  }

  function handlePosted() {
    load(sort, ratingFilter);
  }

  if (status === "loading" && !data) {
    return <RestaurantSkeleton />;
  }

  if (status === "not-found") {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24 text-center">
        <p className="text-[16px] text-ink">We could not find that restaurant.</p>
        <Link href="/" className="hover-leaf-text press-feedback-simple mt-4 inline-block text-[14px] font-medium text-leaf underline underline-offset-2">
          ← All restaurants
        </Link>
      </main>
    );
  }

  if (status === "server-error" && !data) {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24 text-center">
        <p className="text-[16px] text-ink">Something went wrong loading this page.</p>
        <button
          type="button"
          onClick={() => load(sort, ratingFilter)}
          className="hover-leaf-text press-feedback-simple mt-4 text-[14px] font-medium text-leaf underline underline-offset-2 outline-none"
        >
          Try again
        </button>
      </main>
    );
  }

  if (!data) return <RestaurantSkeleton />;

  const filteredReviews = data.reviews.filter((r) =>
    reviewSearch.trim().length === 0 ? true : r.comment.toLowerCase().includes(reviewSearch.trim().toLowerCase()),
  );
  const noMatches = ratingFilter !== null && data.reviews.length === 0;

  const allPhotoDishes: TopDish[] = data.topDishes.map((d) => ({
    id: d.id,
    name: d.name,
    restaurantId: data.id,
    restaurantName: data.name,
    priceInr: d.priceInr,
    isVeg: d.isVeg,
    averageRating: d.averageRating ?? 0,
    starValue: d.starValue,
    photo: d.photo,
    alt: d.alt,
  }));

  return (
    <main className="mx-auto max-w-[1200px] px-4 pb-24 pt-6 sm:px-6 sm:pb-16 lg:px-10">
      <p className="text-[14px] text-muted">
        <Link href="/" className="hover-leaf-text">
          Home
        </Link>{" "}
        <span aria-hidden="true">›</span>{" "}
        <Link href="/" className="hover-leaf-text">
          Ludhiana
        </Link>{" "}
        <span aria-hidden="true">›</span> {data.name}
      </p>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <h1 className="page-title text-ink">{data.name}</h1>
        {!composerOpen && (
          <button
            type="button"
            onClick={() => {
              setComposerOpen(true);
              document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="press-feedback pill hidden bg-leaf px-5 py-2.5 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 sm:inline-block"
          >
            Write a review
          </button>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[14px] text-muted">
        {data.totalReviews > 0 && data.averageRating !== null ? (
          <>
            <span className="font-semibold text-ink">{data.averageRating}</span>
            <StarRow value={data.starValue} size={14} />
            <Link href="#reviews" className="hover-leaf-text underline-offset-2 hover:underline">
              ({data.totalReviews} review{data.totalReviews === 1 ? "" : "s"})
            </Link>
          </>
        ) : (
          <span>No reviews yet</span>
        )}
        <span aria-hidden="true">·</span>
        <span>
          No. {data.position} of {data.totalRestaurants} in Ludhiana
        </span>
        <span aria-hidden="true">·</span>
        <span>{data.cuisine}</span>
        {data.priceLevel !== null && (
          <>
            <span aria-hidden="true">·</span>
            <span>{PRICE_LABEL[data.priceLevel]}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span>{data.area}</span>
        {data.vegetarian && (
          <span className="inline-flex items-center gap-1 text-leaf">
            <VegMarkIcon size={12} /> Pure veg
          </span>
        )}
      </div>

      <div className="mt-6">
        <RestaurantGallery photos={data.photos} />
      </div>

      <StickySectionNav />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <section id="overview">
            {data.description && <p className="text-[16px] leading-relaxed text-ink">{data.description}</p>}
            {allPhotoDishes.length > 0 && (
              <div className="mt-7">
                <DishRail
                  dishes={allPhotoDishes}
                  title="Top-rated dishes"
                  bordered={false}
                  headingClassName="text-[16px] font-semibold"
                />
              </div>
            )}
          </section>

          <section id="menu" className="mt-10 scroll-mt-28">
            <h2 className="section-title text-ink">Menu</h2>
            <div className="mt-4">
              <MenuSection menu={data.menu} highlightDishId={highlightDishId} />
            </div>
          </section>

          <section id="photos" className="mt-10 scroll-mt-28">
            <h2 className="section-title text-ink">Photos</h2>
            {data.photos.length === 0 ? (
              <p className="mt-3 text-[16px] text-muted">No photos yet.</p>
            ) : (
              <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                {data.photos.map((photo, i) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setViewerIndex(i)}
                    className="press-feedback-simple relative aspect-square overflow-hidden photo-corners outline-none focus-visible:ring-2 focus-visible:ring-leaf"
                  >
                    <Image src={photo.file} alt={photo.alt} fill sizes="200px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section id="reviews" className="mt-10 scroll-mt-28">
            <h2 className="section-title text-ink">Reviews</h2>

            {data.totalReviews > 0 && (
              <div className="mt-4 rounded-2xl bg-tint p-6">
                <RatingSummary averageRating={data.averageRating} starValue={data.starValue} totalReviews={data.totalReviews} />
                <div className="mt-5">
                  <RatingBreakdown
                    breakdown={data.ratingBreakdown}
                    selected={ratingFilter}
                    onSelect={(r) => updateView(sort, r === ratingFilter ? null : r)}
                    onClear={() => updateView(sort, null)}
                  />
                </div>
              </div>
            )}

            {/* Opening the composer is handled by the header, the sticky
                side panel (desktop), or the fixed bottom bar (phone) - one
                "Write a review" entry point per viewport, not a second one
                duplicated here. */}
            {composerOpen && (
              <div className="mt-6">
                <ReviewComposer
                  restaurantId={restaurantId}
                  onPosted={handlePosted}
                  onClose={() => setComposerOpen(false)}
                />
              </div>
            )}

            {data.totalReviews === 0 ? (
              <p className="mt-6 text-[16px] text-muted">No reviews yet. Be the first to write one above.</p>
            ) : (
              <>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                  <div className="relative">
                    <SearchIcon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      type="text"
                      value={reviewSearch}
                      onChange={(e) => setReviewSearch(e.target.value)}
                      placeholder="Search reviews"
                      className="pill border border-hairline bg-surface py-2 pl-9 pr-3.5 text-[14px] text-ink outline-none placeholder:text-muted focus-visible:border-leaf"
                    />
                  </div>
                  <ReviewSortSelect value={sort} onChange={(next) => updateView(next, ratingFilter)} />
                </div>

                <div
                  style={{
                    transitionProperty: "opacity",
                    transitionDuration: "180ms",
                    transitionTimingFunction: "var(--ease-out)",
                    opacity: status === "loading" ? 0.5 : 1,
                  }}
                >
                  {noMatches ? (
                    <div className="mt-6 text-[16px] text-muted">
                      <p>No {ratingFilter}-star reviews yet.</p>
                      <button
                        type="button"
                        onClick={() => updateView(sort, null)}
                        className="hover-leaf-text press-feedback-simple mt-2 font-medium text-leaf underline underline-offset-2 outline-none"
                      >
                        Show all reviews
                      </button>
                    </div>
                  ) : filteredReviews.length === 0 ? (
                    <p className="mt-6 text-[16px] text-muted">No reviews match &ldquo;{reviewSearch}&rdquo;.</p>
                  ) : (
                    <div className="mt-2 divide-y divide-hairline">
                      {filteredReviews.map((review) => (
                        <ReviewCard key={review.id} review={review} highlightQuery={reviewSearch} />
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>

        {/* Desktop-only side column: rating, write-a-review, meta - the
            mobile layout already covers this via the header block and the
            fixed bottom button. */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-6 rounded-2xl border border-hairline p-6">
            <RatingSummary averageRating={data.averageRating} starValue={data.starValue} totalReviews={data.totalReviews} />
            {composerOpen ? (
              <a
                href="#reviews"
                className="hover-leaf-text text-[14px] font-medium text-leaf underline underline-offset-2"
              >
                Your review form is open below ↓
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setComposerOpen(true);
                  document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="press-feedback pill bg-leaf px-5 py-2.5 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2"
              >
                Write a review
              </button>
            )}
            <div className="hairline-top pt-5 text-[14px] text-muted">
              <p>{data.area}, Ludhiana</p>
              {data.priceLevel !== null && (
                <p className="mt-1">
                  {PRICE_LABEL[data.priceLevel]} · {data.cuisine}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Phone: a fixed Write a review button, hidden while the composer
          is open. */}
      {!composerOpen && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-surface p-4 sm:hidden">
          <button
            type="button"
            onClick={() => {
              setComposerOpen(true);
              document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="press-feedback pill w-full bg-leaf py-3 text-[16px] font-medium text-white outline-none"
          >
            Write a review
          </button>
        </div>
      )}

      {viewerIndex !== null && (
        <PhotoViewer photos={data.photos} startIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
      )}
    </main>
  );
}
