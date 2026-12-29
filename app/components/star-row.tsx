// A row of five stars showing a rating that may include a half star. The
// backend always sends starValue already rounded to the nearest half -
// this component only draws it, in 0.5 steps, never rounds a second time.
// Filled stars are never distinguished by colour alone: they carry a
// star-outline stroke, empty stars are outline only, so the difference
// survives colour blindness and greyscale alike.

import { useId } from "react";

const STAR_PATH =
  "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z";

function Star({ fill, size }: { fill: "full" | "half" | "none"; size: number }) {
  const id = `half-${useId()}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {fill === "half" && (
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
            <stop offset="50%" stopColor="var(--star)" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
      )}
      <path
        d={STAR_PATH}
        fill={fill === "full" ? "var(--star)" : fill === "half" ? `url(#${id})` : "none"}
        stroke={fill === "none" ? "var(--input-border)" : "var(--star-outline)"}
        strokeWidth={fill === "none" ? 1.6 : 1.2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarRow({ value, size = 16 }: { value: number; size?: number }) {
  const stars = [1, 2, 3, 4, 5].map((n) => {
    if (value >= n) return "full" as const;
    if (value >= n - 0.5) return "half" as const;
    return "none" as const;
  });

  return (
    <span className="inline-flex items-center gap-[3px]" role="img" aria-label={`${value} out of 5 stars`}>
      {stars.map((fill, i) => (
        <Star key={i} fill={fill} size={size} />
      ))}
    </span>
  );
}
