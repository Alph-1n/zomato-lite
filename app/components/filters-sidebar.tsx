import { FilterControls } from "@/app/components/filter-controls";
import type { ListFilters } from "@/lib/restaurant";
import type { PriceLevel } from "@/lib/types";

export function FiltersSidebar({
  filters,
  facets,
  onChange,
}: {
  filters: ListFilters;
  facets: { cuisine: { value: string; count: number }[]; price: { value: PriceLevel; count: number }[]; area: { value: string; count: number }[] };
  onChange: (next: ListFilters) => void;
}) {
  return (
    <aside className="hidden w-[240px] shrink-0 lg:block">
      <div className="sticky top-24">
        <h2 className="text-[16px] font-semibold text-ink">Filters</h2>
        <div className="mt-4">
          <FilterControls filters={filters} facets={facets} onChange={onChange} />
        </div>
      </div>
    </aside>
  );
}
