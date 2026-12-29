// Shapes returned by the backend. The frontend only ever displays these -
// it never recomputes an average, a count, a price level, or a rank.

export type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string | null;
};

export type RatingBreakdownEntry = {
  rating: number;
  count: number;
  share: number;
};

export type Photo = {
  id: number;
  file: string;
  alt: string;
  position: number;
  menuItemId: number | null;
  author: string;
  license: string;
  sourceUrl: string;
};

export type PriceLevel = 1 | 2 | 3;

export const PRICE_LABEL: Record<PriceLevel, string> = {
  1: "₹",
  2: "₹₹",
  3: "₹₹₹",
};

export type SortKey = "recommended" | "highest" | "most-reviewed" | "price-low";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "highest", label: "Highest rated" },
  { value: "most-reviewed", label: "Most reviewed" },
  { value: "price-low", label: "Price: low to high" },
];

export type ReviewSortKey = "newest" | "oldest" | "highest" | "lowest";

export const REVIEW_SORT_OPTIONS: { value: ReviewSortKey; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
];

// One row in the homepage list - everything needed to browse and compare
// without opening the restaurant.
export type RestaurantListing = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  starValue: number;
  totalReviews: number;
  priceLevel: PriceLevel | null;
  vegetarian: boolean;
  photos: Photo[];
  menuPreview: string[];
  menuItemCount: number;
  reviewSnippets: string[];
};

export type RestaurantListResponse = {
  restaurants: RestaurantListing[];
  total: number;
  facets: {
    cuisine: { value: string; count: number }[];
    price: { value: PriceLevel; count: number }[];
    area: { value: string; count: number }[];
  };
  topDishes: TopDish[];
};

export type TopDish = {
  id: number;
  name: string;
  restaurantId: number;
  restaurantName: string;
  priceInr: number;
  isVeg: boolean;
  averageRating: number;
  starValue: number;
  photo: string | null;
  alt: string | null;
};

export type MenuItemDetail = {
  id: number;
  category: string;
  name: string;
  description: string;
  priceInr: number;
  isVeg: boolean;
  photo: string | null;
  alt: string | null;
  averageRating: number | null;
  starValue: number;
  reviewCount: number;
};

export type DishReview = {
  id: number;
  rating: number;
  comment: string | null;
  createdAt: string;
  authorName: string | null;
};

export type RestaurantDetail = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  description: string | null;
  averageRating: number | null;
  starValue: number;
  totalReviews: number;
  priceLevel: PriceLevel | null;
  vegetarian: boolean;
  position: number;
  totalRestaurants: number;
  photos: Photo[];
  menu: MenuItemDetail[];
  topDishes: MenuItemDetail[];
  ratingBreakdown: RatingBreakdownEntry[];
  reviews: Review[];
};

export type SearchSuggestion =
  | { kind: "restaurant"; id: number; name: string; cuisine: string }
  | { kind: "dish"; id: number; name: string; restaurantId: number; restaurantName: string };
