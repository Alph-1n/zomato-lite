"use client";

import { useState } from "react";
import Image from "next/image";
import { PhotoViewer } from "@/app/components/photo-viewer";
import type { Photo } from "@/lib/types";

export function RestaurantGallery({ photos }: { photos: Photo[] }) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return <div className="h-[220px] w-full photo-corners bg-tint sm:h-[420px]" aria-hidden="true" />;
  }

  const [main, ...rest] = photos;
  const grid = rest.slice(0, 4);
  const extraCount = photos.length - 1 - grid.length;

  return (
    <>
      {/* Mobile: one large photo, tap to see the rest. Desktop: a large
          photo beside a 2x2 grid, the last cell offering "See all N". */}
      <div className="grid gap-1.5 sm:h-[420px] sm:grid-cols-[1fr_280px] sm:grid-rows-1">
        <button
          type="button"
          onClick={() => setViewerIndex(0)}
          className="press-feedback-simple relative h-[220px] w-full overflow-hidden photo-corners outline-none focus-visible:ring-2 focus-visible:ring-leaf sm:h-full"
        >
          <Image src={main.file} alt={main.alt} fill sizes="(max-width: 640px) 100vw, 60vw" priority className="object-cover" />
        </button>

        <div className="hidden grid-cols-2 grid-rows-2 gap-1.5 sm:grid">
          {grid.map((photo, i) => {
            const isLastVisible = i === grid.length - 1;
            const showOverlay = isLastVisible && extraCount > 0;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setViewerIndex(i + 1)}
                className="press-feedback-simple relative h-full w-full overflow-hidden photo-corners outline-none focus-visible:ring-2 focus-visible:ring-leaf"
              >
                <Image src={photo.file} alt={photo.alt} fill sizes="140px" className="object-cover" />
                {showOverlay && (
                  <span className="absolute inset-0 grid place-items-center bg-ink/50 text-[14px] font-medium text-white">
                    See all {photos.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {viewerIndex !== null && (
        <PhotoViewer photos={photos} startIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
      )}
    </>
  );
}
