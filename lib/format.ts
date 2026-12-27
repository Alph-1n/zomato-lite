// Small display helpers shared by every screen. Pure formatting only - no
// decision that belongs on the backend lives here.

export const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"] as const;

export function ratingWord(rating: number): string {
  return RATING_WORDS[rating] ?? "";
}

// Always rendered in India time, regardless of the visitor's own device
// timezone - the restaurant is in Ludhiana, and a timestamp that moved with
// the reader would be a different fact each time.
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
