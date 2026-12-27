import { StarRow } from "./star-row";
import { AnimatedNumber } from "./animated-number";

// The average, printed exactly as the backend sent it. No rounding, no
// division happens here - averageRating already arrived as 4.3. When it
// changes (only ever after a new review posts, since it describes every
// review regardless of any filter), it rolls to the new value instead of
// snapping - the one showpiece motion moment on this page.
export function RatingSummary({
  averageRating,
  totalReviews,
}: {
  averageRating: number | null;
  totalReviews: number;
}) {
  if (totalReviews === 0 || averageRating === null) {
    return <p className="text-[15px] text-muted">No reviews yet</p>;
  }

  return (
    <div>
      <p
        className="font-display text-6xl font-semibold tabular-nums text-ink"
        style={{ lineHeight: 1 }}
      >
        <AnimatedNumber value={averageRating} />
      </p>
      <div className="mt-3 flex items-center gap-2">
        <StarRow value={Math.round(averageRating)} size={16} />
        <span className="text-sm tabular-nums text-muted">
          {totalReviews} review{totalReviews === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}
