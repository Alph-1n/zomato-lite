// A quiet placeholder shaped exactly like the real page - same grid areas,
// same rough proportions - so nothing jumps when the real content arrives.
export function RestaurantSkeleton() {
  return (
    <div
      className="restaurant-grid mx-auto max-w-[1120px] px-6 py-10 lg:px-10 lg:py-14"
      aria-hidden="true"
    >
      <div style={{ gridArea: "header" }} className="rounded-2xl bg-field/60 p-8">
        <div className="h-9 w-56 animate-pulse rounded-md bg-surface/70" />
        <div className="mt-3 h-4 w-40 animate-pulse rounded-md bg-surface/50" />
      </div>

      <div
        style={{ gridArea: "left" }}
        className="hidden flex-col gap-10 lg:flex"
      >
        <div className="h-24 w-28 animate-pulse rounded-md bg-edge/15" />
        <div className="h-48 animate-pulse rounded-md bg-edge/10" />
      </div>

      <div
        style={{ gridArea: "rating" }}
        className="h-24 w-28 animate-pulse rounded-md bg-edge/15 lg:hidden"
      />

      <div
        style={{ gridArea: "composer" }}
        className="h-44 animate-pulse rounded-2xl bg-edge/10"
      />

      <div
        style={{ gridArea: "breakdown" }}
        className="h-48 animate-pulse rounded-md bg-edge/10 lg:hidden"
      />

      <div style={{ gridArea: "reviews" }} className="flex flex-col gap-4">
        <div className="h-20 animate-pulse rounded-xl bg-edge/10" />
        <div className="h-20 animate-pulse rounded-xl bg-edge/10" />
        <div className="h-20 animate-pulse rounded-xl bg-edge/10" />
      </div>
    </div>
  );
}
