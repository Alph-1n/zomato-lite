// A small seasonal accent, drawn with the same straight-stitch-and-diamond
// technique as the phulkari flowers rather than a Christmas emoji or a
// generic ornament - two holly-leaf diamonds and two berries. Decorative
// only, and deliberately rare: this is a few days of seasonal touch, not a
// new visual identity.
export function HollySprig({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
    >
      <line x1="20" y1="30" x2="14" y2="14" stroke="var(--holly)" strokeWidth={0.8} />
      <line x1="20" y1="30" x2="26" y2="14" stroke="var(--holly)" strokeWidth={0.8} />

      <polygon
        points="14,8 19,14 14,22 9,14"
        fill="var(--holly)"
        stroke="var(--holly)"
        strokeWidth={0.6}
        strokeLinejoin="round"
      />
      <polygon
        points="26,8 31,14 26,22 21,14"
        fill="var(--holly)"
        stroke="var(--holly)"
        strokeWidth={0.6}
        strokeLinejoin="round"
      />

      <circle cx="18" cy="29" r="2.4" fill="var(--berry)" />
      <circle cx="22.5" cy="30.5" r="2.4" fill="var(--berry)" />
      <circle cx="20.5" cy="33.5" r="2.4" fill="var(--berry)" />
    </svg>
  );
}
