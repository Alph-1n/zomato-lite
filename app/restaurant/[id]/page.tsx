"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { StarRow } from "@/app/components/stars";

// Screen 2 — the restaurant page.
//
// There is no arithmetic in this file. averageRating arrives as 4.5 and is
// printed as 4.5. totalReviews arrives as 4. latestReview arrives already
// chosen, and `reviews` arrives already sorted and already excluding it.
// Every decision was made in the backend.

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type Restaurant = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<Restaurant | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading",
  );

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          setStatus("missing");
          return;
        }
        setData(await res.json());
        setStatus("ready");
      })
      .catch(() => setStatus("missing"));
  }, [id]);

  if (status === "loading") {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24">
        <p className="text-sm text-muted">Loading…</p>
      </main>
    );
  }

  if (status === "missing" || !data) {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24">
        <p className="text-sm text-muted">We could not find that restaurant.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[560px] px-6 py-16 sm:py-24">
      <h1 className="text-3xl font-medium tracking-tight">{data.name}</h1>
      <p className="mt-2 text-sm text-muted">
        {data.cuisine} · {data.area}
      </p>

      {data.totalReviews === 0 ? (
        <section className="mt-12 rounded-xl border border-dashed border-line px-6 py-12 text-center">
          <p className="text-[15px]">No reviews yet.</p>
          <p className="mt-2 text-sm text-muted">
            Be the first person to say something about this place.
          </p>
          <Link
            href={`/review/${id}`}
            className="mt-6 inline-block rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background"
          >
            Write the first review
          </Link>
        </section>
      ) : (
        <>
          <section className="mt-10 flex items-baseline gap-3 border-b border-line pb-10">
            {/* The average. Printed, not calculated. */}
            <span className="text-6xl font-light tracking-tight tabular-nums">
              {data.averageRating}
            </span>
            <span className="text-sm text-muted">
              {data.totalReviews} review{data.totalReviews === 1 ? "" : "s"}
            </span>
          </section>

          {data.latestReview && (
            <section className="mt-10">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                Latest review
              </p>
              <article className="mt-3 rounded-xl border border-accent/20 bg-accent-soft px-5 py-5">
                <div className="flex items-center justify-between">
                  <StarRow value={data.latestReview.rating} size={15} />
                  <time className="text-xs text-muted">
                    {formatDate(data.latestReview.createdAt)}
                  </time>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed">
                  {data.latestReview.comment}
                </p>
              </article>
            </section>
          )}

          {data.reviews.length > 0 && (
            <section className="mt-12">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                Earlier
              </p>
              <ul className="mt-3 divide-y divide-line">
                {data.reviews.map((review) => (
                  <li key={review.id} className="py-5">
                    <div className="flex items-center justify-between">
                      <StarRow value={review.rating} size={13} />
                      <time className="text-xs text-muted">
                        {formatDate(review.createdAt)}
                      </time>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-foreground/90">
                      {review.comment}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Link
            href={`/review/${id}`}
            className="mt-12 inline-block rounded-lg border border-line bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
          >
            Write a review
          </Link>
        </>
      )}
    </main>
  );
}
