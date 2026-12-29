"use client";

import { useEffect, useRef, useState } from "react";
import { StarPicker } from "./star-picker";
import { RATING_WORDS } from "@/lib/format";
import { usePointerPress } from "@/lib/use-pointer-press";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { useFormDraft } from "@/lib/use-draft";
import { CloseIcon } from "@/app/components/icons";

type ErrorState = { kind: "validation" | "connection"; message: string } | null;
type Draft = { rating: number; comment: string; name: string };

export function ReviewComposer({
  restaurantId,
  onPosted,
  onClose,
}: {
  restaurantId: number;
  onPosted?: () => void;
  onClose?: () => void;
}) {
  const reduceMotion = usePrefersReducedMotion();
  const submitPress = usePointerPress();
  const [draft, setDraft, clearDraft] = useFormDraft<Draft>(`zomato-lite:review-draft:${restaurantId}`, {
    rating: 0,
    comment: "",
    name: "",
  });
  const { rating, comment, name } = draft;
  const setRating = (r: number) => setDraft((d) => ({ ...d, rating: r }));
  const setComment = (c: string) => setDraft((d) => ({ ...d, comment: c }));
  const setName = (n: string) => setDraft((d) => ({ ...d, name: n }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ErrorState>(null);
  const [posted, setPosted] = useState(false);
  const writeAnotherRef = useRef<HTMLButtonElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  // The Submit button a keyboard user just activated is removed from the
  // DOM the moment this succeeds. Without this, focus would silently fall
  // back to the document body - move it to the one control that replaces it.
  useEffect(() => {
    if (posted) writeAnotherRef.current?.focus();
  }, [posted]);

  // The one special moment the brief calls out by name: posting a review.
  // Plays once, right when the confirmation mounts - never scale(0), and
  // the reduced-motion branch keeps the fade (comprehension) while
  // dropping the scale (movement).
  useEffect(() => {
    if (!posted || !successRef.current) return;
    if (reduceMotion) {
      successRef.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease" });
      return;
    }
    successRef.current.animate(
      [
        { transform: "scale(0.96)", opacity: 0 },
        { transform: "scale(1)", opacity: 1 },
      ],
      { duration: 280, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
    // Only ever plays once, right when this exact confirmation mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posted]);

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
        body: JSON.stringify({ restaurantId, rating, comment, authorName: name.trim() || undefined }),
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
    setPosted(true);
    clearDraft();
    onPosted?.();
  }

  function writeAnother() {
    setPosted(false);
    setDraft({ rating: 0, comment: "", name: "" });
    setError(null);
  }

  function rateADish() {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (posted) {
    return (
      <div ref={successRef} role="status" className="rounded-2xl border border-hairline bg-surface p-6 text-center">
        <p className="text-[18px] font-semibold text-leaf">Thanks, your review is live</p>
        <div className="mt-3 flex items-center justify-center gap-4">
          <button
            ref={writeAnotherRef}
            type="button"
            onClick={writeAnother}
            className="hover-leaf-text press-feedback-simple text-[14px] font-medium text-leaf underline underline-offset-2 outline-none"
          >
            Write another review
          </button>
          <button
            type="button"
            onClick={rateADish}
            className="hover-leaf-text press-feedback-simple text-[14px] font-medium text-leaf underline underline-offset-2 outline-none"
          >
            Rate a dish you had
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-6">
      <div className="flex items-start justify-between gap-3">
        <p aria-live="polite" className="text-[18px] font-semibold text-ink">
          {rating > 0 ? RATING_WORDS[rating] : "How was your meal?"}
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close without posting"
            className="press-feedback-simple -m-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted outline-none focus-visible:text-leaf"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      <div className="mt-4">
        <StarPicker value={rating} onChange={setRating} />
      </div>

      {/* The comment box is always in the DOM; its row only opens once a
          rating is picked, animated via a grid-template-rows reveal (the
          one height-adjacent exception to transform/opacity motion). It
          only ever opens, never closes again, so there is no exit case to
          worry about. */}
      <div
        style={
          reduceMotion
            ? {
                display: "grid",
                gridTemplateRows: rating > 0 ? "1fr" : "0fr",
                visibility: rating > 0 ? "visible" : "hidden",
                opacity: rating > 0 ? 1 : 0,
                transitionProperty: "opacity",
                transitionDuration: "150ms",
                transitionTimingFunction: "ease",
              }
            : {
                display: "grid",
                gridTemplateRows: rating > 0 ? "1fr" : "0fr",
                transitionProperty: "grid-template-rows",
                transitionDuration: "250ms",
                transitionTimingFunction: "var(--ease-out)",
                visibility: rating > 0 ? "visible" : "hidden",
              }
        }
      >
        <div className="overflow-hidden">
          <div className="mt-5 flex flex-col gap-3">
            <div>
              <label htmlFor="review-comment" className="sr-only">
                Your review
              </label>
              <textarea
                id="review-comment"
                rows={4}
                tabIndex={rating > 0 ? 0 : -1}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="What did you eat? How was it?"
                className="w-full resize-none rounded-xl border border-input-border bg-surface px-4 py-3 text-[16px] leading-relaxed text-ink outline-none transition-colors duration-150 placeholder:text-muted focus-visible:border-leaf"
              />
            </div>
            <div>
              <label htmlFor="review-name" className="sr-only">
                Your name (optional)
              </label>
              <input
                id="review-name"
                type="text"
                tabIndex={rating > 0 ? 0 : -1}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name (optional)"
                maxLength={80}
                className="w-full rounded-xl border border-input-border bg-surface px-4 py-2.5 text-[15px] text-ink outline-none transition-colors duration-150 placeholder:text-muted focus-visible:border-leaf"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-lg bg-error/10 px-4 py-3 text-[14px] text-error">
          <p>{error.message}</p>
          {error.kind === "connection" && (
            <button
              type="button"
              onClick={handleSubmit}
              className="press-feedback-simple mt-2 font-medium underline underline-offset-2 outline-none"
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
        data-pressed={submitPress.pressed}
        {...submitPress.bind}
        className="press-feedback pill mt-5 w-full px-5 py-3 text-[15px] font-medium outline-none transition-colors duration-150 disabled:cursor-not-allowed enabled:bg-leaf enabled:text-white disabled:bg-tint disabled:text-muted"
      >
        {submitting ? "Posting…" : "Submit review"}
      </button>
      {missing && !submitting ? (
        <p className="mt-2 text-[14px] text-muted">{missing}</p>
      ) : (
        <p className="mt-2 text-[14px] text-muted">Your review posts publicly and can&apos;t be edited afterward.</p>
      )}
    </div>
  );
}
