"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon, EditIcon } from "@/app/components/icons";
import { SearchOverlay } from "@/app/components/search-overlay";

export function Header() {
  const pathname = usePathname();
  const [overlay, setOverlay] = useState<"browse" | "review" | null>(null);

  // On a restaurant's own page, "Write a review" should open that
  // restaurant's review form directly rather than asking which restaurant
  // was visited - the visitor is already looking at it.
  const restaurantMatch = pathname.match(/^\/restaurant\/(\d+)/);
  const reviewHref = restaurantMatch ? `/restaurant/${restaurantMatch[1]}?review=1#reviews` : null;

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
          className="hover-tint pill press-feedback-simple hidden flex-1 items-center gap-2 border border-hairline px-4 py-2.5 text-left text-[16px] text-muted outline-none focus-visible:ring-2 focus-visible:ring-leaf sm:flex sm:max-w-[420px]"
        >
          <SearchIcon size={18} />
          Search restaurants, cuisines or dishes
        </button>

        <nav className="ml-auto flex items-center gap-3 sm:gap-5">
          <Link
            href="/"
            className="hover-leaf-text hidden text-[16px] font-medium text-ink sm:inline"
          >
            Restaurants
          </Link>

          {reviewHref ? (
            <Link
              href={reviewHref}
              className="press-feedback pill hidden bg-leaf px-4 py-2.5 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 sm:inline-block"
            >
              Write a review
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setOverlay("review")}
              className="press-feedback pill hidden bg-leaf px-4 py-2.5 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 sm:inline-block"
            >
              Write a review
            </button>
          )}

          {/* Mobile: compact icons stand in for the pill box and button. */}
          <button
            type="button"
            onClick={() => setOverlay("browse")}
            aria-label="Search restaurants, cuisines or dishes"
            className="press-feedback-simple grid h-11 w-11 place-items-center rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-leaf sm:hidden"
          >
            <SearchIcon />
          </button>
          {/* Pencil-for-review is a far less universal convention than a
              magnifying glass, so it keeps a visible label even in this
              compact mobile row rather than riding on aria-label alone. */}
          {reviewHref ? (
            <Link
              href={reviewHref}
              className="press-feedback-simple pill flex h-11 items-center gap-1.5 bg-leaf px-3 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 sm:hidden"
            >
              <EditIcon size={15} />
              Review
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setOverlay("review")}
              className="press-feedback-simple pill flex h-11 items-center gap-1.5 bg-leaf px-3 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 sm:hidden"
            >
              <EditIcon size={15} />
              Review
            </button>
          )}
        </nav>
      </div>

      {overlay && <SearchOverlay mode={overlay} onClose={() => setOverlay(null)} />}
    </header>
  );
}
