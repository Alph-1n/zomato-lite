"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/app/components/icons";
import { useDialogFocus } from "@/lib/use-dialog-focus";
import type { Photo } from "@/lib/types";

// A full-screen photo viewer: arrow keys and swipe move between photos,
// Escape closes it, Tab stays trapped inside it, focus returns to whatever
// opened it, and a caption names what is actually shown.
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
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogFocus(dialogRef, onClose);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") setIndex((i) => Math.min(photos.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [photos.length]);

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
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <span className="text-[14px] tabular-nums text-white/70">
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

        <button
          type="button"
          aria-label="Previous photo"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="press-feedback-simple absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white disabled:invisible"
        >
          <ChevronLeftIcon />
        </button>
        <button
          type="button"
          aria-label="Next photo"
          disabled={index === photos.length - 1}
          onClick={() => setIndex((i) => Math.min(photos.length - 1, i + 1))}
          className="press-feedback-simple absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white disabled:invisible"
        >
          <ChevronRightIcon />
        </button>
      </div>

      <p className="px-5 py-4 text-center text-[14px] text-white/80">{photo.alt}</p>
    </div>
  );
}
