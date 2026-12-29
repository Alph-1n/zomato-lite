import { StarRow } from "@/app/components/star-row";
import { AnimatedNumber } from "@/app/components/animated-number";
import { ratingWord } from "@/lib/format";

// The average, printed exactly as the backend sent it. No rounding, no
// division happens here - averageRating already arrived as 4.3. When it
// changes (only ever after a new review posts, since it describes every
// review regardless of any filter), it rolls to the new value instead of
// snapping - the one showpiece motion moment on this page.
export function RatingSummary({
  averageRating,
  starValue,
  totalReviews,
}: {
  averageRating: number | null;
  starValue: number;
  totalReviews: number;
}) {
  if (totalReviews === 0 || averageRating === null) {
    return <p className="text-[15px] text-muted">No reviews yet</p>;
  }

  return (
    <div className="flex items-center gap-4">
      <p className="font-display text-5xl font-bold tabular-nums text-ink" style={{ lineHeight: 1 }}>
        <AnimatedNumber value={averageRating} />
      </p>
      <div>
        <p className="text-[15px] font-semibold text-ink">{ratingWord(averageRating)}</p>
        <div className="mt-1 flex items-center gap-2">
          <StarRow value={starValue} size={15} />
          <span className="text-[13px] tabular-nums text-muted">
            {totalReviews} review{totalReviews === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  );
}
