"use client";

import { CheckIcon } from "@/app/components/icons";
import { PRICE_LABEL, type PriceLevel } from "@/lib/types";
import type { ListFilters } from "@/lib/restaurant";

const MIN_RATING_OPTIONS = [4.5, 4, 3.5, 3];

function Checkbox({
  checked,
  label,
  count,
  onToggle,
}: {
  checked: boolean;
  label: string;
  count?: number;
  onToggle: () => void;
}) {
  return (
    <label className="hover-tint flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-[14px] text-ink">
      <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors duration-150 ${
          checked ? "border-leaf bg-leaf text-white" : "border-input-border text-transparent"
        } peer-focus-visible:ring-2 peer-focus-visible:ring-leaf peer-focus-visible:ring-offset-1`}
      >
        <CheckIcon size={12} />
      </span>
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-[14px] tabular-nums text-muted">{count}</span>}
    </label>
  );
}

export function FilterControls({
  filters,
  facets,
  onChange,
}: {
  filters: ListFilters;
  facets: { cuisine: { value: string; count: number }[]; price: { value: PriceLevel; count: number }[]; area: { value: string; count: number }[] };
  onChange: (next: ListFilters) => void;
}) {
  function toggleArrayValue<T>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  return (
    <div className="flex flex-col gap-7">
      {facets.cuisine.length > 0 && (
        <div>
          <h3 className="text-[14px] font-semibold text-ink">Cuisine</h3>
          <div className="mt-2 flex flex-col">
            {facets.cuisine.map((f) => (
              <Checkbox
                key={f.value}
                checked={filters.cuisine.includes(f.value)}
                label={f.value}
                count={f.count}
                onToggle={() => onChange({ ...filters, cuisine: toggleArrayValue(filters.cuisine, f.value) })}
              />
            ))}
          </div>
        </div>
      )}

      {facets.price.length > 0 && (
        <div>
          <h3 className="text-[14px] font-semibold text-ink">Price</h3>
          <div className="mt-2 flex flex-col">
            {facets.price.map((f) => (
              <Checkbox
                key={f.value}
                checked={filters.price.includes(f.value)}
                label={PRICE_LABEL[f.value]}
                count={f.count}
                onToggle={() => onChange({ ...filters, price: toggleArrayValue(filters.price, f.value) })}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-[14px] font-semibold text-ink">Rating</h3>
        <div role="radiogroup" aria-label="Minimum rating" className="mt-2 flex flex-col">
          {MIN_RATING_OPTIONS.map((option) => {
            const checked = filters.minRating === option;
            return (
              <label
                key={option}
                className="hover-tint flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-[14px] text-ink"
              >
                <input
                  type="radio"
                  name="min-rating"
                  checked={checked}
                  // A native radio never fires onChange when you click the
                  // one that's already checked - the browser doesn't
                  // change its state, so there's no change to report. Only
                  // onClick fires in that case, so the "click again to
                  // clear" behavior has to live there instead.
                  onChange={() => onChange({ ...filters, minRating: option })}
                  onClick={() => {
                    if (checked) onChange({ ...filters, minRating: null });
                  }}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition-colors duration-150 ${
                    checked ? "border-leaf" : "border-input-border"
                  } peer-focus-visible:ring-2 peer-focus-visible:ring-leaf peer-focus-visible:ring-offset-1`}
                >
                  {checked && <span className="h-2.5 w-2.5 rounded-full bg-leaf" />}
                </span>
                <span>{option.toFixed(1)} and up</span>
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-[14px] font-semibold text-ink">Vegetarian</h3>
        <div className="mt-2 flex flex-col">
          <Checkbox
            checked={filters.vegOnly}
            label="Vegetarian only"
            onToggle={() => onChange({ ...filters, vegOnly: !filters.vegOnly })}
          />
        </div>
      </div>

      {facets.area.length > 0 && (
        <div>
          <h3 className="text-[14px] font-semibold text-ink">Area</h3>
          <div className="mt-2 flex flex-col">
            {facets.area.map((f) => (
              <Checkbox
                key={f.value}
                checked={filters.area.includes(f.value)}
                label={f.value}
                count={f.count}
                onToggle={() => onChange({ ...filters, area: toggleArrayValue(filters.area, f.value) })}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
