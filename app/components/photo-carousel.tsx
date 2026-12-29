"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/app/components/icons";
import type { Photo } from "@/lib/types";

// The listing-card carousel: five photos, arrows on hover, swipe on touch,
// dots, and the first photo loaded eagerly while the rest wait until
// someone actually interacts with it. Clicking the photo opens the
// restaurant; the arrows and dots sit outside the link entirely, so using
// them never navigates.
export function PhotoCarousel({
  photos,
  href,
  sizes,
  priority = false,
}: {
  photos: Photo[];
  href: string;
  sizes: string;
  priority?: boolean;
}) {
  const [interacted, setInteracted] = useState(false);
  const [index, setIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  function markInteracted() {
    if (!interacted) setInteracted(true);
  }

  function goTo(nextIndex: number) {
    markInteracted();
    const clamped = Math.max(0, Math.min(photos.length - 1, nextIndex));
    setIndex(clamped);
    const el = trackRef.current;
    if (el) el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
  }

  function handleScroll() {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  }

  if (photos.length === 0) {
    return <div className="photo-corners h-full w-full bg-tint" aria-hidden="true" />;
  }

  return (
    <div
      className="group relative h-full w-full overflow-hidden photo-corners bg-tint"
      onMouseEnter={markInteracted}
      onTouchStart={markInteracted}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="carousel-track flex h-full w-full snap-x overflow-x-auto"
      >
        {photos.map((photo, i) => (
          <Link key={photo.id} href={href} className="carousel-slide relative block h-full w-full shrink-0">
            {(i === 0 || interacted) && (
              <Image
                src={photo.file}
                alt={photo.alt}
                fill
                sizes={sizes}
                priority={priority && i === 0}
                className="object-cover"
              />
            )}
          </Link>
        ))}
      </div>

      {photos.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.preventDefault();
              goTo(index - 1);
            }}
            className="press-feedback-simple absolute left-1.5 top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 outline-none transition-opacity duration-150 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-leaf group-hover:opacity-100 disabled:hidden"
            disabled={index === 0}
          >
            <ChevronLeftIcon size={16} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.preventDefault();
              goTo(index + 1);
            }}
            className="press-feedback-simple absolute right-1.5 top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 outline-none transition-opacity duration-150 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-leaf group-hover:opacity-100 disabled:hidden"
            disabled={index === photos.length - 1}
          >
            <ChevronRightIcon size={16} />
          </button>

          <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {photos.map((photo, i) => (
              <button
                key={photo.id}
                type="button"
                aria-label={`Photo ${i + 1} of ${photos.length}`}
                aria-current={i === index}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(i);
                }}
                className={`h-1.5 w-1.5 rounded-full outline-none transition-colors duration-150 ${
                  i === index ? "bg-white" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
