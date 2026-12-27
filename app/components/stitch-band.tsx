import { PhulkariFlower } from "./phulkari-flower";
import type { Stitch } from "@/lib/types";

// The header's cloth: one flower per review, oldest to newest. This is a
// direct, honest rendering of the `stitches` field - not wallpaper. It has
// to stay true if the underlying reviews change, so it never does anything
// but map the data it was given.
export function StitchBand({ stitches }: { stitches: Stitch[] }) {
  if (stitches.length === 0) {
    return (
      <div className="flex items-center gap-2">
        <PhulkariFlower rating={0} size={28} className="opacity-40" />
        <span className="text-sm text-muted">Nothing stitched yet</span>
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="img"
      aria-label={`${stitches.length} review${stitches.length === 1 ? "" : "s"} stitched into this restaurant's cloth, oldest to newest`}
    >
      {stitches.map((stitch) => (
        <PhulkariFlower key={stitch.id} rating={stitch.rating} size={22} />
      ))}
    </div>
  );
}
