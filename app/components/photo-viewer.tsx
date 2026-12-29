"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/app/components/icons";
import type { Photo } from "@/lib/types";

// A full-screen photo viewer: arrow keys and swipe move between photos,
// Escape closes it, and a caption names what is actually shown.
export function PhotoViewer({
  photos,
  startIndex,
  onClose,
}: {
  photos: Photo[];
  startIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setIndex((i) => Math.min(photos.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose, photos.length]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }
  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta > 50) setIndex((i) => Math.max(0, i - 1));
    else if (delta < -50) setIndex((i) => Math.min(photos.length - 1, i + 1));
    touchStartX.current = null;
  }

  const photo = photos[index];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <span className="text-[13px] tabular-nums text-white/70">
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="press-feedback-simple text-white outline-none"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="relative flex-1">
        <Image src={photo.file} alt={photo.alt} fill sizes="100vw" className="object-contain" priority />

        {index > 0 && (
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="press-feedback-simple absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeftIcon />
          </button>
        )}
        {index < photos.length - 1 && (
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => setIndex((i) => Math.min(photos.length - 1, i + 1))}
            className="press-feedback-simple absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRightIcon />
          </button>
        )}
      </div>

      <p className="px-5 py-4 text-center text-[14px] text-white/80">{photo.alt}</p>
    </div>
  );
}
