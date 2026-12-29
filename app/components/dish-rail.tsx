import Image from "next/image";
import Link from "next/link";
import { StarRow } from "@/app/components/star-row";
import { VegMarkIcon, NonVegMarkIcon } from "@/app/components/icons";
import { formatPrice } from "@/lib/format";
import type { TopDish } from "@/lib/types";

export function DishRail({
  dishes,
  title = "Dishes people rate highest",
  bordered = true,
  headingClassName = "section-title",
}: {
  dishes: TopDish[];
  title?: string;
  bordered?: boolean;
  headingClassName?: string;
}) {
  if (dishes.length === 0) return null;

  return (
    <section className={bordered ? "hairline-top hairline-bottom py-7" : ""}>
      <h2 className={`${headingClassName} text-ink`}>{title}</h2>
      <div className="scroll-rail mt-4 flex gap-4 overflow-x-auto pb-1">
        {dishes.map((dish) => (
          <Link
            key={dish.id}
            href={`/restaurant/${dish.restaurantId}?dish=${dish.id}#menu`}
            className="hover-tint press-feedback-simple w-[160px] shrink-0 rounded-xl p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-leaf"
          >
            <div className="relative aspect-square w-full overflow-hidden photo-corners bg-tint">
              {dish.photo ? (
                <Image src={dish.photo} alt={dish.alt ?? dish.name} fill sizes="160px" className="object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center">
                  {dish.isVeg ? <VegMarkIcon size={28} /> : <NonVegMarkIcon size={28} />}
                </div>
              )}
            </div>
            <p className="mt-2 text-[14px] font-medium leading-snug text-ink">{dish.name}</p>
            <p className="mt-0.5 text-[12px] text-muted">{dish.restaurantName}</p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <StarRow value={dish.starValue} size={12} />
              <span className="text-[12px] tabular-nums text-muted">{formatPrice(dish.priceInr)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
