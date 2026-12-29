"use client";

import { useEffect } from "react";
import { DishRow } from "@/app/components/dish-row";
import type { MenuItemDetail } from "@/lib/types";

export function MenuSection({
  menu,
  highlightDishId,
}: {
  menu: MenuItemDetail[];
  highlightDishId: number | null;
}) {
  useEffect(() => {
    if (highlightDishId === null) return;
    const el = document.getElementById(`dish-${highlightDishId}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (menu.length === 0) {
    return <p className="text-[16px] text-muted">The menu for this restaurant is not listed yet.</p>;
  }

  const categories = Array.from(new Set(menu.map((m) => m.category)));

  return (
    <div className="flex flex-col gap-8">
      {categories.map((category) => (
        <div key={category}>
          <h3 className="text-[16px] font-semibold text-ink">{category}</h3>
          <div className="mt-1 divide-y divide-hairline">
            {menu
              .filter((m) => m.category === category)
              .map((dish) => (
                <DishRow key={dish.id} dish={dish} highlighted={dish.id === highlightDishId} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
