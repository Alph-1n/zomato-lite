"use client";

import Link from "next/link";
import { ReviewComposer } from "@/app/components/review-composer";

export function ReviewView({
  restaurantId,
  restaurantName,
}: {
  restaurantId: number;
  restaurantName: string | null;
}) {
  if (restaurantName === null) {
    // Match the restaurant page's own not-found treatment: a plain message,
    // no live form underneath it. Letting someone fill in a whole review
    // for a restaurant that does not exist, only to find out on submit, is
    // exactly the wasted effort error prevention exists to avoid.
    return (
      <main className="mx-auto max-w-[560px] px-6 py-24 text-center">
        <p className="text-[17px] text-ink">We could not find that restaurant.</p>
        <Link
          href="/"
          className="hover-leaf-text mt-4 inline-block text-sm font-medium text-leaf underline underline-offset-2"
        >
          ← All restaurants
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[560px] px-6 py-16 sm:py-24">
      <Link
        href={`/restaurant/${restaurantId}`}
        className="hover-leaf-text text-sm text-muted underline underline-offset-2"
      >
        ← Back to the restaurant
      </Link>

      <p className="mt-6 text-sm text-muted">Write a review</p>
      <h1
        className="mt-1 font-display text-3xl font-semibold text-ink"
        style={{ lineHeight: 1.15 }}
      >
        {restaurantName}
      </h1>

      <div className="mt-8">
        <ReviewComposer restaurantId={restaurantId} mode="standalone" />
      </div>
    </main>
  );
}
