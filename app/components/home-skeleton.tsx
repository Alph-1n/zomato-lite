function Row() {
  return (
    <div className="flex animate-pulse flex-col gap-4 py-7 sm:flex-row sm:gap-6">
      <div className="aspect-[4/3] w-full shrink-0 rounded-xl bg-tint sm:h-[210px] sm:w-[280px]" />
      <div className="min-w-0 flex-1">
        <div className="h-5 w-2/3 rounded bg-tint" />
        <div className="mt-3 h-4 w-1/3 rounded bg-tint" />
        <div className="mt-3 h-4 w-1/2 rounded bg-tint" />
        <div className="mt-4 h-4 w-full rounded bg-tint" />
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="divide-y divide-hairline">
      <Row />
      <Row />
      <Row />
    </div>
  );
}
