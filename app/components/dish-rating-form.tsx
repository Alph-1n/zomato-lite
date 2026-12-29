"use client";

import { useEffect, useRef, useState } from "react";
import { StarPicker } from "@/app/components/star-picker";
import { usePointerPress } from "@/lib/use-pointer-press";
import { useFormDraft } from "@/lib/use-draft";

type Draft = { rating: number; comment: string; name: string };

export function DishRatingForm({
  menuItemId,
  onDone,
}: {
  menuItemId: number;
  onDone: () => void;
}) {
  const [draft, setDraft, clearDraft] = useFormDraft<Draft>(`zomato-lite:dish-draft:${menuItemId}`, {
    rating: 0,
    comment: "",
    name: "",
  });
  const { rating, comment, name } = draft;
  const setRating = (r: number) => setDraft((d) => ({ ...d, rating: r }));
  const setComment = (c: string) => setDraft((d) => ({ ...d, comment: c }));
  const setName = (n: string) => setDraft((d) => ({ ...d, name: n }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState(false);
  const submitPress = usePointerPress();
  const doneRef = useRef<HTMLButtonElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  // Same fix review-composer.tsx applies for the same reason: the control a
  // keyboard user just activated is about to leave the DOM, so move focus
  // to the one thing that replaces it before that happens, rather than
  // letting it fall back to <body>.
  useEffect(() => {
    if (posted) doneRef.current?.focus();
  }, [posted]);

  // Rating one dish happens often across a visit to the menu - unlike the
  // one full review per restaurant, this is a frequent action, so it gets
  // only a quiet opacity cue (already reduced-motion-safe as-is), not the
  // composer's bigger confirmation.
  useEffect(() => {
    if (!posted || !successRef.current) return;
    successRef.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease" });
  }, [posted]);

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
      clearDraft();
    } catch {
      setSubmitting(false);
      setError("Could not reach the server.");
    }
  }

  if (posted) {
    return (
      <div ref={successRef} className="mt-3 flex items-center gap-3">
        <p role="status" className="text-[14px] font-medium text-leaf">
          Thanks for rating this dish.
        </p>
        <button
          ref={doneRef}
          type="button"
          onClick={onDone}
          className="hover-leaf-text press-feedback-simple text-[14px] font-medium text-leaf underline underline-offset-2 outline-none"
        >
          Done
        </button>
      </div>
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
        maxLength={80}
        className="mt-2 w-full rounded-lg border border-input-border bg-surface px-3 py-2 text-[14px] text-ink outline-none placeholder:text-muted focus-visible:border-leaf"
      />

      {error && (
        <p role="alert" className="mt-2 text-[14px] text-error">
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
          className="press-feedback pill bg-leaf px-4 py-2 text-[14px] font-medium text-white outline-none disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted"
        >
          {submitting ? "Saving…" : "Submit rating"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="hover-leaf-text press-feedback-simple px-2 py-2 text-[14px] font-medium text-muted outline-none"
        >
          Cancel
        </button>
      </div>
      <p className="mt-2 text-[14px] text-muted">Your rating posts publicly and can&apos;t be edited afterward.</p>
    </div>
  );
}
