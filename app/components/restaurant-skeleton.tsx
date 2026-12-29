export function RestaurantSkeleton() {
  return (
    <main className="mx-auto max-w-[1200px] animate-pulse px-4 py-8 sm:px-6 lg:px-10">
      <div className="h-[220px] w-full rounded-xl bg-tint sm:h-[420px]" />
      <div className="mt-6 h-8 w-1/2 rounded bg-tint" />
      <div className="mt-3 h-4 w-1/3 rounded bg-tint" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <div className="h-24 w-full rounded-xl bg-tint" />
          <div className="h-24 w-full rounded-xl bg-tint" />
          <div className="h-24 w-full rounded-xl bg-tint" />
        </div>
        <div className="h-48 w-full rounded-xl bg-tint" />
      </div>
    </main>
  );
}
