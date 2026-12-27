// A row of five stars showing a rating. Display only - it draws what it is
// handed and decides nothing. Filled stars are never distinguished by
// colour alone: they carry a mustard-line outline, empty stars are outline
// only, so the difference survives colour blindness and greyscale alike.

const STAR_PATH =
  "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z";

function Star({ filled, size }: { filled: boolean; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={STAR_PATH}
        fill={filled ? "var(--mustard)" : "none"}
        stroke={filled ? "var(--mustard-line)" : "var(--edge)"}
        strokeWidth={filled ? 1.2 : 1.6}
        strokeLinejoin="round"
        style={{ transition: "fill 160ms ease, stroke 160ms ease" }}
      />
    </svg>
  );
}

export function StarRow({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span
      className="inline-flex items-center gap-[3px]"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} filled={n <= value} size={size} />
      ))}
    </span>
  );
}
