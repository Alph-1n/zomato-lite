"use client";

import { useState } from "react";
import Link from "next/link";
import { SearchIcon } from "@/app/components/icons";
import { SearchOverlay } from "@/app/components/search-overlay";

export function Header() {
  const [overlay, setOverlay] = useState<"browse" | "review" | null>(null);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface">
      <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <Link href="/" className="shrink-0 font-display text-[20px] font-extrabold text-ink">
          Zomato Lite
        </Link>

        {/* Desktop: a pill search box in the header. */}
        <button
          type="button"
          onClick={() => setOverlay("browse")}
          className="hover-tint pill press-feedback-simple hidden flex-1 items-center gap-2 border border-hairline px-4 py-2.5 text-left text-[15px] text-muted outline-none focus-visible:ring-2 focus-visible:ring-leaf sm:flex sm:max-w-[420px]"
        >
          <SearchIcon size={18} />
          Search restaurants, cuisines or dishes
        </button>

        <nav className="ml-auto flex items-center gap-5">
          <Link
            href="/"
            className="hover-leaf-text hidden text-[15px] font-medium text-ink sm:inline"
          >
            Restaurants
          </Link>
          <button
            type="button"
            onClick={() => setOverlay("review")}
            className="pill press-feedback hidden bg-leaf px-4 py-2.5 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 sm:inline-block"
          >
            Write a review
          </button>

          {/* Mobile: a compact search icon stands in for the pill box. */}
          <button
            type="button"
            onClick={() => setOverlay("browse")}
            aria-label="Search restaurants, cuisines or dishes"
            className="press-feedback-simple grid h-9 w-9 place-items-center rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-leaf sm:hidden"
          >
            <SearchIcon />
          </button>
        </nav>
      </div>

      {overlay && <SearchOverlay mode={overlay} onClose={() => setOverlay(null)} />}
    </header>
  );
}
