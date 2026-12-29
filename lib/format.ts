// Small display helpers shared by every screen. Pure formatting only - no
// decision that belongs on the backend lives here.

export const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"] as const;

export function ratingWord(rating: number): string {
  const rounded = Math.round(rating);
  return RATING_WORDS[rounded] ?? "";
}

// Always rendered in India time, regardless of the visitor's own device
// timezone - the restaurants are in Ludhiana, and a timestamp that moved
// with the reader would be a different fact each time.
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatPrice(priceInr: number): string {
  return `₹${priceInr}`;
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}
