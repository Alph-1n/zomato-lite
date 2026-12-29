"use client";

import { useState } from "react";
import { StarPicker } from "@/app/components/star-picker";
import { usePointerPress } from "@/lib/use-pointer-press";

export function DishRatingForm({
  menuItemId,
  onDone,
}: {
  menuItemId: number;
  onDone: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState(false);
  const submitPress = usePointerPress();

  async function handleSubmit() {
    if (rating === 0 || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/dish-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menuItemId,
          rating,
          comment: comment.trim() || undefined,
          authorName: name.trim() || undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSubmitting(false);
        setError(body.error ?? "Could not save your rating.");
        return;
      }
      setSubmitting(false);
      setPosted(true);
      window.setTimeout(onDone, 1200);
    } catch {
      setSubmitting(false);
      setError("Could not reach the server.");
    }
  }

  if (posted) {
    return (
      <p role="status" className="mt-3 text-[14px] font-medium text-leaf">
        Thanks for rating this dish.
      </p>
    );
  }

  return (
    <div className="mt-3 rounded-xl bg-tint p-4">
      <StarPicker value={rating} onChange={setRating} />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Add a comment (optional)"
        rows={2}
        className="mt-3 w-full resize-none rounded-lg border border-input-border bg-surface px-3 py-2 text-[14px] text-ink outline-none placeholder:text-muted focus-visible:border-leaf"
      />
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name (optional)"
        className="mt-2 w-full rounded-lg border border-input-border bg-surface px-3 py-2 text-[14px] text-ink outline-none placeholder:text-muted focus-visible:border-leaf"
      />

      {error && (
        <p role="alert" className="mt-2 text-[13px] text-error">
          {error}
        </p>
      )}

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={rating === 0 || submitting}
          data-pressed={submitPress.pressed}
          {...submitPress.bind}
          className="press-feedback pill bg-leaf px-4 py-2 text-[13px] font-medium text-white outline-none disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted"
        >
          {submitting ? "Saving…" : "Submit rating"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="hover-leaf-text press-feedback-simple px-2 py-2 text-[13px] font-medium text-muted outline-none"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
