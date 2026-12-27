"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarPicker } from "./star-picker";
import { RATING_WORDS } from "@/lib/format";

type ErrorState = { kind: "validation" | "connection"; message: string } | null;

export function ReviewComposer({
  restaurantId,
  mode,
  onPosted,
}: {
  restaurantId: number;
  mode: "inline" | "standalone";
  onPosted?: () => void;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ErrorState>(null);
  const [posted, setPosted] = useState(false);

  const missing =
    rating === 0 && comment.trim().length === 0
      ? "Pick a rating and write a few words to post your review."
      : rating === 0
        ? "Pick a rating to post your review."
        : comment.trim().length === 0
          ? "Write a few words to post your review."
          : null;

  const canSubmit = missing === null && !submitting;

  async function handleSubmit() {
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    let response: Response;
    try {
      response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, rating, comment }),
      });
    } catch {
      setSubmitting(false);
      setError({ kind: "connection", message: "Could not reach the server." });
      return;
    }

    let data: { error?: string } = {};
    try {
      data = await response.json();
    } catch {
      setSubmitting(false);
      setError({ kind: "connection", message: "Could not reach the server." });
      return;
    }

    if (!response.ok) {
      // Word for word what the backend said - never a message we made up.
      setSubmitting(false);
      setError({ kind: "validation", message: data.error ?? "Could not save your review." });
      return;
    }

    setSubmitting(false);

    if (mode === "standalone") {
      router.push(`/restaurant/${restaurantId}`);
      return;
    }

    setPosted(true);
    onPosted?.();
  }

  function writeAnother() {
    setPosted(false);
    setRating(0);
    setComment("");
    setError(null);
  }

  if (posted) {
    return (
      <div className="rounded-2xl border border-edge/25 bg-surface p-6 text-center">
        <p className="font-display text-lg font-semibold text-leaf">
          Thanks, your review is live
        </p>
        <button
          type="button"
          onClick={writeAnother}
          className="hover-leaf-text press-feedback mt-3 text-sm font-medium text-leaf underline underline-offset-2 outline-none"
        >
          Write another review
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-edge/25 bg-surface p-6">
      <p aria-live="polite" className="font-display text-xl font-semibold text-ink">
        {rating > 0 ? RATING_WORDS[rating] : "How was your meal?"}
      </p>

      <div className="mt-4">
        <StarPicker value={rating} onChange={setRating} />
      </div>

      {rating > 0 && (
        <div className="mt-5">
          <label htmlFor="review-comment" className="sr-only">
            Your review
          </label>
          <textarea
            id="review-comment"
            rows={4}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="What did you eat? How was it?"
            className="w-full resize-none rounded-xl border border-edge/40 bg-ground px-4 py-3 text-[17px] leading-relaxed text-ink outline-none transition-colors duration-150 placeholder:text-muted focus-visible:border-leaf"
          />
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-error/10 px-4 py-3 text-[15px] text-error"
        >
          <p>{error.message}</p>
          {error.kind === "connection" && (
            <button
              type="button"
              onClick={handleSubmit}
              className="press-feedback mt-2 font-medium underline underline-offset-2 outline-none"
            >
              Try again
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="press-feedback mt-5 w-full rounded-xl px-5 py-3 text-[15px] font-medium outline-none transition-colors duration-150 disabled:cursor-not-allowed enabled:bg-leaf enabled:text-white disabled:bg-field disabled:text-leaf"
      >
        {submitting ? "Posting…" : "Submit review"}
      </button>
      {missing && !submitting && (
        <p className="mt-2 text-sm text-muted">{missing}</p>
      )}
    </div>
  );
}
