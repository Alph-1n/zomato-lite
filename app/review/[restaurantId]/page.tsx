"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

// Screen 1 — write a review.
//
// This screen collects three things and hands them to the backend. It makes
// no decisions about whether they are acceptable; it only tries to stop
// honest mistakes before they travel. The backend decides.

export default function ReviewPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const router = useRouter();

  const [name, setName] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetched only so the heading can say what you are reviewing.
  useEffect(() => {
    fetch(`/api/restaurants/${restaurantId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setName(data ? data.name : null))
      .catch(() => setName(null));
  }, [restaurantId]);

  const canSubmit = rating > 0 && comment.trim().length > 0 && !submitting;

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Show what the backend said, not a message we made up.
        setError(data.error ?? "Could not save your review.");
        setSubmitting(false);
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
    } catch {
      setError("Could not reach the server.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[560px] px-6 py-16 sm:py-24">
      <p className="text-xs uppercase tracking-[0.14em] text-muted">
        Write a review
      </p>
      <h1 className="mt-3 text-2xl font-medium tracking-tight">
        {name ?? " "}
      </h1>

      <div className="mt-12">
        <label className="block text-sm text-muted">Your rating</label>
        <div
          className="mt-3 flex gap-1"
          onMouseLeave={() => setHovered(0)}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              aria-pressed={rating === n}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHovered(n)}
              className="rounded-md p-1 transition-colors hover:bg-accent-soft"
            >
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill={n <= (hovered || rating) ? "var(--accent)" : "var(--line)"}
              >
                <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            </button>
          ))}
          <span className="ml-3 self-center text-sm text-muted">
            {rating > 0 ? `${rating} of 5` : ""}
          </span>
        </div>
      </div>

      <div className="mt-10">
        <label htmlFor="comment" className="block text-sm text-muted">
          Your review
        </label>
        <textarea
          id="comment"
          rows={5}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What did you eat? How was it?"
          className="mt-3 w-full resize-none rounded-lg border border-line bg-card px-4 py-3 text-[15px] leading-relaxed outline-none placeholder:text-muted/60 focus:border-accent"
        />
      </div>

      {error && (
        <p className="mt-6 rounded-lg border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="mt-8 w-full rounded-lg bg-foreground px-5 py-3 text-[15px] font-medium text-background transition-opacity disabled:cursor-not-allowed disabled:opacity-25"
      >
        {submitting ? "Saving…" : "Submit review"}
      </button>
    </main>
  );
}
