"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RestaurantListing } from "@/app/components/restaurant-listing";
import { FiltersSidebar } from "@/app/components/filters-sidebar";
import { FiltersSheet } from "@/app/components/filters-sheet";
import { FilterChips } from "@/app/components/filter-chips";
import { SortSelect } from "@/app/components/sort-select";
import { DishRail } from "@/app/components/dish-rail";
import { HomeSkeleton } from "@/app/components/home-skeleton";
import { FilterIcon } from "@/app/components/icons";
import { parseListParams, listFiltersToQuery } from "@/lib/view-params";
import type { ListFilters } from "@/lib/restaurant";
import type { RestaurantListResponse } from "@/lib/types";

type Status = "ready" | "loading" | "error";

export function HomeView({ initialData }: { initialData: RestaurantListResponse }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters: ListFilters = (() => {
    const parsed = parseListParams(searchParams);
    return parsed.ok
      ? parsed.filters
      : { cuisine: [], price: [], minRating: null, vegOnly: false, area: [], search: "", sort: "recommended" };
  })();

  const [data, setData] = useState<RestaurantListResponse>(initialData);
  const [status, setStatus] = useState<Status>("ready");
  const [sheetOpen, setSheetOpen] = useState(false);

  const load = useCallback(async (nextFilters: ListFilters) => {
    setStatus("loading");
    try {
      const query = listFiltersToQuery(nextFilters).toString();
      const res = await fetch(`/api/restaurants${query ? `?${query}` : ""}`);
      if (!res.ok) {
        setStatus("error");
        return;
      }
      const body = (await res.json()) as RestaurantListResponse;
      setData(body);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  const isFirstRender = useRef(true);
  const filtersKey = JSON.stringify(filters);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    load(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, load]);

  function updateFilters(next: ListFilters) {
    const query = listFiltersToQuery(next).toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  }

  function toggleCuisineChip(value: string) {
    const nextCuisine = filters.cuisine.includes(value)
      ? filters.cuisine.filter((v) => v !== value)
      : [...filters.cuisine, value];
    updateFilters({ ...filters, cuisine: nextCuisine });
  }

  const hasActiveFilters =
    filters.cuisine.length > 0 ||
    filters.price.length > 0 ||
    filters.minRating !== null ||
    filters.vegOnly ||
    filters.area.length > 0;

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <p className="text-[14px] text-muted">
        Home <span aria-hidden="true">›</span> Ludhiana
      </p>
      <h1 className="page-title mt-1 text-ink">Restaurants in Ludhiana</h1>

      {/* Mobile: Filters button + quick cuisine chips, sideways scrolling. */}
      <div className="scroll-rail mt-5 flex gap-2 overflow-x-auto lg:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="hover-tint press-feedback-simple pill flex shrink-0 items-center gap-1.5 border border-hairline px-3.5 py-2 text-[14px] font-medium text-ink outline-none"
        >
          <FilterIcon size={15} />
          Filters
          {hasActiveFilters && <span className="h-1.5 w-1.5 rounded-full bg-leaf" />}
        </button>
        {data.facets.cuisine.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => toggleCuisineChip(f.value)}
            className={`press-feedback-simple pill shrink-0 border px-3.5 py-2 text-[14px] outline-none ${
              filters.cuisine.includes(f.value)
                ? "border-leaf bg-leaf text-white"
                : "border-hairline text-ink hover-tint"
            }`}
          >
            {f.value}
          </button>
        ))}
      </div>

      <div className="mt-6 flex gap-10 lg:mt-8">
        <FiltersSidebar filters={filters} facets={data.facets} onChange={updateFilters} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-muted">
              {data.total} restaurant{data.total === 1 ? "" : "s"}
            </p>
            <SortSelect value={filters.sort} onChange={(sort) => updateFilters({ ...filters, sort })} />
          </div>

          <div className="mt-3">
            <FilterChips filters={filters} onChange={updateFilters} />
          </div>

          {status === "error" && (
            <div className="py-10 text-center">
              <p className="text-[15px] text-ink">Something went wrong loading restaurants.</p>
              <button
                type="button"
                onClick={() => load(filters)}
                className="hover-leaf-text press-feedback-simple mt-3 text-sm font-medium text-leaf underline underline-offset-2 outline-none"
              >
                Try again
              </button>
            </div>
          )}

          {status !== "error" && data.total === 0 && (
            <div className="py-10 text-center">
              <p className="text-[15px] text-ink">No restaurants match these filters.</p>
              <button
                type="button"
                onClick={() => updateFilters({ ...filters, cuisine: [], price: [], minRating: null, vegOnly: false, area: [] })}
                className="hover-leaf-text press-feedback-simple mt-3 text-sm font-medium text-leaf underline underline-offset-2 outline-none"
              >
                Clear filters
              </button>
            </div>
          )}

          {status !== "error" && data.total > 0 && (
            <div
              style={{
                transitionProperty: "opacity",
                transitionDuration: "180ms",
                transitionTimingFunction: "var(--ease-out)",
                opacity: status === "loading" ? 0.5 : 1,
              }}
            >
              <div className="divide-y divide-hairline">
                {data.restaurants.slice(0, 4).map((restaurant, i) => (
                  <RestaurantListing key={restaurant.id} restaurant={restaurant} priority={i === 0} />
                ))}
              </div>

              {/* A browse-discovery feature, not a filtered-view one: shown
                  only on the plain, unfiltered list, so it never
                  appears/disappears as a side effect of narrowing filters. */}
              {!hasActiveFilters && filters.search.trim().length === 0 && data.topDishes.length > 0 && (
                <DishRail dishes={data.topDishes} />
              )}

              <div className="divide-y divide-hairline">
                {data.restaurants.slice(4).map((restaurant) => (
                  <RestaurantListing key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            </div>
          )}

          {status === "loading" && data.total === 0 && <HomeSkeleton />}
        </div>
      </div>

      <FiltersSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        facets={data.facets}
        onChange={updateFilters}
        resultCount={data.total}
      />
    </main>
  );
}
