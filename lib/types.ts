// Shapes returned by the backend. The frontend only ever displays these -
// it never recomputes, sorts, or totals anything from them.

export type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

export type RatingBreakdownEntry = {
  rating: number;
  count: number;
  share: number;
};

export type Stitch = {
  id: number;
  rating: number;
};

export type SortKey = "newest" | "oldest" | "highest" | "lowest";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
];

export type RestaurantData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
  ratingBreakdown: RatingBreakdownEntry[];
  stitches: Stitch[];
};
