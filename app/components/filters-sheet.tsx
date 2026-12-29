"use client";

import { useEffect, useRef, useState } from "react";
import { FilterControls } from "@/app/components/filter-controls";
import { CloseIcon } from "@/app/components/icons";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import type { ListFilters } from "@/lib/restaurant";
import type { PriceLevel } from "@/lib/types";

export function FiltersSheet({
  open,
  onClose,
  filters,
  facets,
  onChange,
  resultCount,
}: {
  open: boolean;
  onClose: () => void;
  filters: ListFilters;
  facets: { cuisine: { value: string; count: number }[]; price: { value: PriceLevel; count: number }[]; area: { value: string; count: number }[] };
  onChange: (next: ListFilters) => void;
  resultCount: number;
}) {
  const [mounted, setMounted] = useState(open);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useDialogFocus(panelRef, onClose, open);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
      <div
        className="sheet-backdrop absolute inset-0 bg-ink/40"
        style={{ opacity: open ? 1 : 0 }}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        data-open={open}
        onTransitionEnd={() => {
          if (!open) setMounted(false);
        }}
        className="sheet-panel absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-2xl bg-surface"
      >
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <h2 className="text-[16px] font-semibold text-ink">Filters</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="press-feedback-simple text-muted outline-none focus-visible:text-leaf"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <FilterControls filters={filters} facets={facets} onChange={onChange} />
        </div>

        <div className="border-t border-hairline p-4">
          <button
            type="button"
            onClick={onClose}
            className="press-feedback pill w-full bg-leaf py-3 text-[16px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2"
          >
            Show {resultCount} restaurant{resultCount === 1 ? "" : "s"}
          </button>
        </div>
      </div>
    </div>
  );
}
