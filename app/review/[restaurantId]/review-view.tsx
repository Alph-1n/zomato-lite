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
        {restaurantName ?? "Restaurant not found"}
      </h1>

      <div className="mt-8">
        <ReviewComposer restaurantId={restaurantId} mode="standalone" />
      </div>
    </main>
  );
}
