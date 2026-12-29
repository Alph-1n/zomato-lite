"use client";

import { useState } from "react";
import Image from "next/image";
import { StarRow } from "@/app/components/star-row";
import { DishRatingForm } from "@/app/components/dish-rating-form";
import { VegMarkIcon, NonVegMarkIcon } from "@/app/components/icons";
import { formatPrice } from "@/lib/format";
import type { MenuItemDetail } from "@/lib/types";

export function DishRow({ dish, highlighted = false }: { dish: MenuItemDetail; highlighted?: boolean }) {
  const [rating, setRating] = useState(false);

  return (
    <div
      id={`dish-${dish.id}`}
      className={`flex gap-4 py-5 ${highlighted ? "rounded-xl bg-tint px-4" : ""}`}
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden photo-corners bg-tint">
        {dish.photo ? (
          <Image src={dish.photo} alt={dish.alt ?? dish.name} fill sizes="80px" className="object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center">
            {dish.isVeg ? <VegMarkIcon size={22} /> : <NonVegMarkIcon size={22} />}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5 font-medium text-ink">
            {dish.isVeg ? <VegMarkIcon /> : <NonVegMarkIcon />}
            {dish.name}
            <span className="text-[14px] font-normal text-muted">{dish.isVeg ? "Veg" : "Non-veg"}</span>
          </span>
          <span className="text-[14px] font-medium tabular-nums text-ink">{formatPrice(dish.priceInr)}</span>
        </div>

        <p className="mt-1 text-[14px] leading-relaxed text-muted">{dish.description}</p>

        <div className="mt-2 flex items-center gap-3">
          {dish.averageRating !== null ? (
            <span className="flex items-center gap-1.5 text-[14px] text-muted">
              <StarRow value={dish.starValue} size={13} />
              <span className="tabular-nums">({dish.reviewCount})</span>
            </span>
          ) : (
            <span className="text-[14px] text-muted">No ratings yet</span>
          )}
          <button
            type="button"
            onClick={() => setRating((v) => !v)}
            className="hover-leaf-text press-feedback-simple text-[14px] font-medium text-leaf outline-none"
          >
            Rate this dish
          </button>
        </div>

        {rating && <DishRatingForm menuItemId={dish.id} onDone={() => setRating(false)} />}
      </div>
    </div>
  );
}
