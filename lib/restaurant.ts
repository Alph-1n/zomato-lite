import { getSql } from "@/lib/db";
import type {
  MenuItemDetail,
  Photo,
  PriceLevel,
  RatingBreakdownEntry,
  RestaurantDetail,
  RestaurantListing,
  Review,
  ReviewSortKey,
  SearchSuggestion,
  SortKey,
  TopDish,
} from "@/lib/types";

const MAX_POSTGRES_INT = 2147483647;

export function isValidId(id: number): boolean {
  return Number.isInteger(id) && id <= MAX_POSTGRES_INT && id >= -MAX_POSTGRES_INT - 1;
}

// Rounds an average rating to the nearest half star - 0 for "no reviews yet".
// The only place this rounding happens; every screen draws whatever this
// returns, never rounding a second time itself.
export function starValueFromAverage(average: number | null): number {
  if (average === null) return 0;
  return Math.round(average * 2) / 2;
}

// Price level is a bucket over the restaurant's own average menu price,
// computed fresh every read, never stored. Thresholds were picked by
// looking at the real menu prices across all ten restaurants (₹100-₹403
// average): roughly a third of restaurants land in each bucket.
export function priceLevelFromAvgPrice(avgPrice: number | null): PriceLevel | null {
  if (avgPrice === null) return null;
  if (avgPrice <= 160) return 1;
  if (avgPrice <= 280) return 2;
  return 3;
}

// -----------------------------------------------------------------------
// Raw fetch: every restaurant, their menus, photos and reviews, each as one
// query against its own table. The dataset is ten restaurants and under a
// hundred rows in any one table, so grouping, filtering, sorting, faceting
// and searching all happen here in plain JS rather than as five
// increasingly elaborate SQL queries - same computed-at-read-time facts,
// far easier to get right and to re-verify.

type RawRestaurant = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  description: string | null;
};

type RawMenuItem = {
  id: number;
  restaurant_id: number;
  category: string;
  name: string;
  description: string;
  price_inr: number;
  is_veg: boolean;
};

type RawPhoto = {
  id: number;
  restaurant_id: number;
  menu_item_id: number | null;
  file: string;
  alt: string;
  position: number;
  author: string;
  license: string;
  source_url: string;
};

type RawReview = {
  id: number;
  restaurant_id: number;
  rating: number;
  comment: string;
  created_at: string;
  author_name: string | null;
};

type RawDishReview = {
  id: number;
  menu_item_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  author_name: string | null;
};

async function fetchEverything() {
  const sql = getSql();

  const [restaurants, menuItems, photos, reviews, dishReviews] = await Promise.all([
    sql`SELECT id, name, cuisine, area, description FROM restaurants ORDER BY id`,
    sql`SELECT id, restaurant_id, category, name, description, price_inr, is_veg FROM menu_items ORDER BY restaurant_id, id`,
    sql`SELECT id, restaurant_id, menu_item_id, file, alt, position, author, license, source_url FROM photos ORDER BY restaurant_id, position`,
    sql`SELECT id, restaurant_id, rating, comment, created_at, author_name FROM reviews ORDER BY restaurant_id, created_at DESC, id DESC`,
    sql`SELECT id, menu_item_id, rating, comment, created_at, author_name FROM dish_reviews ORDER BY menu_item_id, created_at DESC`,
  ]);

  return {
    restaurants: restaurants as unknown as RawRestaurant[],
    menuItems: menuItems as unknown as RawMenuItem[],
    photos: photos as unknown as RawPhoto[],
    reviews: reviews as unknown as RawReview[],
    dishReviews: dishReviews as unknown as RawDishReview[],
  };
}

function average(ratings: number[]): number | null {
  if (ratings.length === 0) return null;
  const sum = ratings.reduce((a, b) => a + b, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

function toPhoto(row: RawPhoto): Photo {
  return {
    id: row.id,
    file: row.file,
    alt: row.alt,
    position: row.position,
    menuItemId: row.menu_item_id,
    author: row.author,
    license: row.license,
    sourceUrl: row.source_url,
  };
}

function toReview(row: RawReview): Review {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
    authorName: row.author_name,
  };
}

function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const bucket = map.get(k);
    if (bucket) bucket.push(item);
    else map.set(k, [item]);
  }
  return map;
}

// -----------------------------------------------------------------------
// Recommended score: a Bayesian average that pulls a restaurant's score
// toward the site-wide average until it has built up enough of its own
// reviews. In plain English: a brand-new place with one five-star review
// is treated as if it also had PRIOR_WEIGHT reviews at the site average, so
// one lucky review cannot outrank twenty consistently good ones - the
// weighted score only approaches the restaurant's own average once its
// real review count is large compared to PRIOR_WEIGHT.
//
//   score = (v * R + m * C) / (v + m)
//   v = this restaurant's review count
//   R = this restaurant's own average rating (0 if it has none)
//   m = PRIOR_WEIGHT, the number of "phantom" average-rated reviews assumed
//   C = the average rating across every review on the whole site
const PRIOR_WEIGHT = 5;

function recommendedScore(ownAverage: number | null, count: number, siteAverage: number): number {
  const v = count;
  const r = ownAverage ?? 0;
  const m = PRIOR_WEIGHT;
  return (v * r + m * siteAverage) / (v + m);
}

type BuiltRestaurant = {
  raw: RawRestaurant;
  menu: RawMenuItem[];
  photos: RawPhoto[];
  reviews: RawReview[];
  averageRating: number | null;
  totalReviews: number;
  avgMenuPrice: number | null;
  priceLevel: PriceLevel | null;
  vegetarian: boolean;
  recommended: number;
};

async function buildAll(): Promise<{ restaurants: BuiltRestaurant[]; dishReviews: RawDishReview[] }> {
  const { restaurants, menuItems, photos, reviews, dishReviews } = await fetchEverything();

  const menuByRestaurant = groupBy(menuItems, (m) => m.restaurant_id);
  const photosByRestaurant = groupBy(photos, (p) => p.restaurant_id);
  const reviewsByRestaurant = groupBy(reviews, (r) => r.restaurant_id);

  const allRatings = reviews.map((r) => r.rating);
  const siteAverage = average(allRatings) ?? 0;

  const built: BuiltRestaurant[] = restaurants.map((raw) => {
    const menu = menuByRestaurant.get(raw.id) ?? [];
    const myPhotos = photosByRestaurant.get(raw.id) ?? [];
    const myReviews = reviewsByRestaurant.get(raw.id) ?? [];

    const averageRating = average(myReviews.map((r) => r.rating));
    const totalReviews = myReviews.length;
    const avgMenuPrice =
      menu.length > 0
        ? Math.round(menu.reduce((sum, m) => sum + m.price_inr, 0) / menu.length)
        : null;
    const vegetarian = menu.length > 0 && menu.every((m) => m.is_veg);

    return {
      raw,
      menu,
      photos: myPhotos,
      reviews: myReviews,
      averageRating,
      totalReviews,
      avgMenuPrice,
      priceLevel: priceLevelFromAvgPrice(avgMenuPrice),
      vegetarian,
      recommended: recommendedScore(averageRating, totalReviews, siteAverage),
    };
  });

  return { restaurants: built, dishReviews };
}

// -----------------------------------------------------------------------
// Homepage listing

export type ListFilters = {
  cuisine: string[];
  price: PriceLevel[];
  minRating: number | null;
  vegOnly: boolean;
  area: string[];
  search: string;
  sort: SortKey;
};

function matchesFilters(r: BuiltRestaurant, filters: ListFilters, ignore?: keyof ListFilters): boolean {
  if (filters.cuisine.length > 0 && ignore !== "cuisine" && !filters.cuisine.includes(r.raw.cuisine)) {
    return false;
  }
  if (filters.price.length > 0 && ignore !== "price") {
    if (r.priceLevel === null || !filters.price.includes(r.priceLevel)) return false;
  }
  if (filters.minRating !== null && ignore !== "minRating") {
    if (r.averageRating === null || r.averageRating < filters.minRating) return false;
  }
  if (filters.vegOnly && ignore !== "vegOnly" && !r.vegetarian) {
    return false;
  }
  if (filters.area.length > 0 && ignore !== "area" && !filters.area.includes(r.raw.area)) {
    return false;
  }
  if (filters.search.trim().length > 0 && ignore !== "search") {
    const q = filters.search.trim().toLowerCase();
    const nameMatch = r.raw.name.toLowerCase().includes(q);
    const cuisineMatch = r.raw.cuisine.toLowerCase().includes(q);
    const dishMatch = r.menu.some((m) => m.name.toLowerCase().includes(q));
    if (!nameMatch && !cuisineMatch && !dishMatch) return false;
  }
  return true;
}

function sortRestaurants(restaurants: BuiltRestaurant[], sort: SortKey): BuiltRestaurant[] {
  const copy = [...restaurants];
  switch (sort) {
    case "highest":
      return copy.sort((a, b) => (b.averageRating ?? -1) - (a.averageRating ?? -1));
    case "most-reviewed":
      return copy.sort((a, b) => b.totalReviews - a.totalReviews);
    case "price-low":
      return copy.sort((a, b) => (a.avgMenuPrice ?? Infinity) - (b.avgMenuPrice ?? Infinity));
    case "recommended":
    default:
      return copy.sort((a, b) => b.recommended - a.recommended);
  }
}

function toListing(r: BuiltRestaurant): RestaurantListing {
  const sortedMenu = [...r.menu].sort((a, b) => a.id - b.id);
  const menuPreview = sortedMenu.slice(0, 2).map((m) => m.name);
  const sortedReviews = [...r.reviews].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const reviewSnippets = sortedReviews.slice(0, 2).map((rv) => rv.comment);

  return {
    id: r.raw.id,
    name: r.raw.name,
    cuisine: r.raw.cuisine,
    area: r.raw.area,
    averageRating: r.averageRating,
    starValue: starValueFromAverage(r.averageRating),
    totalReviews: r.totalReviews,
    priceLevel: r.priceLevel,
    vegetarian: r.vegetarian,
    photos: r.photos.slice(0, 5).map(toPhoto),
    menuPreview,
    menuItemCount: sortedMenu.length,
    reviewSnippets,
  };
}

export async function listRestaurants(filters: ListFilters) {
  const { restaurants, dishReviews } = await buildAll();

  const matching = restaurants.filter((r) => matchesFilters(r, filters));
  const sorted = sortRestaurants(matching, filters.sort);

  function facetCounts<T extends string | PriceLevel>(
    dimension: keyof ListFilters,
    valueOf: (r: BuiltRestaurant) => T | T[] | null,
  ): { value: T; count: number }[] {
    const pool = restaurants.filter((r) => matchesFilters(r, filters, dimension));
    const counts = new Map<T, number>();
    for (const r of pool) {
      const v = valueOf(r);
      if (v === null) continue;
      const values = Array.isArray(v) ? v : [v];
      for (const value of values) {
        counts.set(value, (counts.get(value) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, count }))
      .filter((entry) => entry.count > 0);
  }

  const cuisineFacets = facetCounts("cuisine", (r) => r.raw.cuisine).sort((a, b) =>
    a.value.localeCompare(b.value),
  );
  const priceFacets = facetCounts<PriceLevel>("price", (r) => r.priceLevel).sort(
    (a, b) => a.value - b.value,
  );
  const areaFacets = facetCounts("area", (r) => r.raw.area).sort((a, b) => a.value.localeCompare(b.value));

  const dishReviewsByMenuItem = groupBy(dishReviews, (d) => d.menu_item_id);
  const topDishes: TopDish[] = [];
  for (const r of restaurants) {
    for (const item of r.menu) {
      const ratings = (dishReviewsByMenuItem.get(item.id) ?? []).map((d) => d.rating);
      const avg = average(ratings);
      if (avg === null) continue;
      const photo = r.photos.find((p) => p.menu_item_id === item.id) ?? null;
      topDishes.push({
        id: item.id,
        name: item.name,
        restaurantId: r.raw.id,
        restaurantName: r.raw.name,
        priceInr: item.price_inr,
        isVeg: item.is_veg,
        averageRating: avg,
        starValue: starValueFromAverage(avg),
        photo: photo?.file ?? null,
        alt: photo?.alt ?? null,
      });
    }
  }
  topDishes.sort((a, b) => b.averageRating - a.averageRating);

  return {
    restaurants: sorted.map(toListing),
    total: sorted.length,
    facets: { cuisine: cuisineFacets, price: priceFacets, area: areaFacets },
    topDishes: topDishes.slice(0, 10),
  };
}

// -----------------------------------------------------------------------
// Restaurant detail page

function fetchReviewsSorted(reviews: RawReview[], sort: ReviewSortKey, ratingFilter: number | null): Review[] {
  const filtered = ratingFilter === null ? reviews : reviews.filter((r) => r.rating === ratingFilter);
  const copy = [...filtered];
  switch (sort) {
    case "oldest":
      copy.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      break;
    case "highest":
      copy.sort(
        (a, b) =>
          b.rating - a.rating || new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      break;
    case "lowest":
      copy.sort(
        (a, b) =>
          a.rating - b.rating || new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      break;
    case "newest":
    default:
      copy.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }
  return copy.map(toReview);
}

export async function loadRestaurantDetail(
  restaurantId: number,
  reviewSort: ReviewSortKey,
  reviewRatingFilter: number | null,
): Promise<RestaurantDetail | null> {
  if (!isValidId(restaurantId)) return null;

  const { restaurants, dishReviews } = await buildAll();
  const ranked = [...restaurants].sort((a, b) => b.recommended - a.recommended);
  const position = ranked.findIndex((r) => r.raw.id === restaurantId) + 1;

  const target = restaurants.find((r) => r.raw.id === restaurantId);
  if (!target) return null;

  const dishReviewsByMenuItem = groupBy(dishReviews, (d) => d.menu_item_id);
  const photosByMenuItem = groupBy(target.photos.filter((p) => p.menu_item_id !== null), (p) =>
    p.menu_item_id as number,
  );

  function toMenuItemDetail(m: RawMenuItem): MenuItemDetail {
    const ratings = (dishReviewsByMenuItem.get(m.id) ?? []).map((d) => d.rating);
    const avg = average(ratings);
    const photo = (photosByMenuItem.get(m.id) ?? [])[0];
    return {
      id: m.id,
      category: m.category,
      name: m.name,
      description: m.description,
      priceInr: m.price_inr,
      isVeg: m.is_veg,
      photo: photo?.file ?? null,
      alt: photo?.alt ?? null,
      averageRating: avg,
      starValue: starValueFromAverage(avg),
      reviewCount: ratings.length,
    };
  }

  const menu = [...target.menu].sort((a, b) => a.id - b.id).map(toMenuItemDetail);
  const topDishes = menu
    .filter((m) => m.averageRating !== null)
    .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))
    .slice(0, 4);

  const totalReviews = target.totalReviews;
  const breakdown: RatingBreakdownEntry[] = [5, 4, 3, 2, 1].map((rating) => {
    const count = target.reviews.filter((r) => r.rating === rating).length;
    const share = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { rating, count, share };
  });

  return {
    id: target.raw.id,
    name: target.raw.name,
    cuisine: target.raw.cuisine,
    area: target.raw.area,
    description: target.raw.description,
    averageRating: target.averageRating,
    starValue: starValueFromAverage(target.averageRating),
    totalReviews,
    priceLevel: target.priceLevel,
    vegetarian: target.vegetarian,
    position,
    totalRestaurants: restaurants.length,
    photos: [...target.photos].sort((a, b) => a.position - b.position).map(toPhoto),
    menu,
    topDishes,
    ratingBreakdown: breakdown,
    reviews: fetchReviewsSorted(target.reviews, reviewSort, reviewRatingFilter),
  };
}

// -----------------------------------------------------------------------
// Search suggestions - restaurants and dishes whose name contains the
// query, case-insensitively. Small dataset, so a simple substring scan.

export async function searchSuggestions(query: string): Promise<SearchSuggestion[]> {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return [];

  const { restaurants } = await buildAll();
  const results: SearchSuggestion[] = [];

  for (const r of restaurants) {
    if (r.raw.name.toLowerCase().includes(q)) {
      results.push({ kind: "restaurant", id: r.raw.id, name: r.raw.name, cuisine: r.raw.cuisine });
    }
  }
  for (const r of restaurants) {
    for (const m of r.menu) {
      if (m.name.toLowerCase().includes(q)) {
        results.push({
          kind: "dish",
          id: m.id,
          name: m.name,
          restaurantId: r.raw.id,
          restaurantName: r.raw.name,
        });
      }
    }
  }

  return results.slice(0, 8);
}

export async function restaurantNameExists(restaurantId: number): Promise<string | null> {
  if (!isValidId(restaurantId)) return null;
  const sql = getSql();
  const rows = await sql`SELECT name FROM restaurants WHERE id = ${restaurantId}`;
  return rows.length > 0 ? (rows[0].name as string) : null;
}

export async function menuItemBelongsTo(menuItemId: number): Promise<{ restaurantId: number; name: string } | null> {
  if (!isValidId(menuItemId)) return null;
  const sql = getSql();
  const rows = await sql`
    SELECT restaurant_id, name FROM menu_items WHERE id = ${menuItemId}
  `;
  return rows.length > 0 ? { restaurantId: rows[0].restaurant_id, name: rows[0].name } : null;
}
