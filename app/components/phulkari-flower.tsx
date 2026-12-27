// One phulkari flower: a centre anchor with five straight-stitch "threads"
// running out to five diamond petals. `rating` (0-5) decides how many
// petals are filled - this is the whole visual idea of the redesign: a
// review posts, a flower stitches in, and more petals are filled for a
// higher rating. A `rating` of 0 draws the faint unstitched outline used
// before any review exists.

const CENTER = { x: 20, y: 20 };

// Five points on a circle around the centre, evenly spaced - the five
// petal positions.
const PETAL_CENTERS = [
  { x: 20, y: 9 },
  { x: 30.5, y: 16.6 },
  { x: 26.5, y: 28.9 },
  { x: 13.5, y: 28.9 },
  { x: 9.5, y: 16.6 },
];

function diamondPoints(cx: number, cy: number, halfWidth: number, halfHeight: number) {
  return `${cx},${cy - halfHeight} ${cx + halfWidth},${cy} ${cx},${cy + halfHeight} ${cx - halfWidth},${cy}`;
}

export function PhulkariFlower({
  rating,
  size = 20,
  className,
}: {
  rating: number;
  size?: number;
  className?: string;
}) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
    >
      {/* the straight stitches connecting the centre to each petal */}
      {PETAL_CENTERS.map((p, i) => (
        <line
          key={`stem-${i}`}
          x1={CENTER.x}
          y1={CENTER.y}
          x2={p.x}
          y2={p.y}
          stroke={i < filled ? "var(--mustard-line)" : "var(--edge)"}
          strokeWidth={0.6}
        />
      ))}

      {/* the five diamond petals, filled in stitching order */}
      {PETAL_CENTERS.map((p, i) => {
        const isFilled = i < filled;
        return (
          <g key={`petal-${i}`}>
            <polygon
              points={diamondPoints(p.x, p.y, 3.4, 4.6)}
              fill={isFilled ? "var(--mustard)" : "none"}
              stroke={isFilled ? "var(--mustard-line)" : "var(--edge)"}
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
            {isFilled && (
              <>
                <line
                  x1={p.x - 1.5}
                  y1={p.y - 1.5}
                  x2={p.x + 1.5}
                  y2={p.y + 1.5}
                  stroke="var(--mustard-line)"
                  strokeWidth={0.5}
                />
                <line
                  x1={p.x - 1.5}
                  y1={p.y + 1.5}
                  x2={p.x + 1.5}
                  y2={p.y - 1.5}
                  stroke="var(--mustard-line)"
                  strokeWidth={0.5}
                />
              </>
            )}
          </g>
        );
      })}

      {/* the centre anchor, always present */}
      <polygon
        points={diamondPoints(CENTER.x, CENTER.y, 2, 2.6)}
        fill="var(--leaf)"
        stroke="var(--leaf)"
        strokeWidth={0.4}
      />
    </svg>
  );
}
