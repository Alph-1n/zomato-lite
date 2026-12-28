# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 15 (App Router, TypeScript), Tailwind CSS 4, Neon Postgres queried with raw SQL via `@neondatabase/serverless`. No ORM, no UI or state library. Deployed on Vercel. Figtree (`next/font/google`) is the one type family, with Mukta Mahee as its fallback so Gurmukhi-script reviews render correctly without a second family switch.

## Users

Two kinds of visitor: someone comparing several restaurants by photo, cuisine, price and rating to decide where to eat, who scans a dense list before opening one place; and someone who just ate somewhere and wants to leave a review, or rate a specific dish, in under a minute. Diaspora and Punjabi-speaking reviewers are an explicit, confirmed audience — reviews may be written in Gurmukhi script.

## Product Purpose

A photo-led restaurant discovery and review site for Ludhiana. It borrows Tripadvisor's restaurant-page **layout patterns** — photos lead, listings are dense and easy to compare, filters sit on the left, each restaurant has a rich page — without borrowing any of Tripadvisor's or Zomato's actual brand: no shared name, logo, owl, round rating bubbles, badges, or bright green. It still demonstrates that ratings, counts, price level and "recommended" order are computed at read time from stored facts, never stored as derived columns.

## Positioning

Not a phulkari-embroidery novelty and not a Zomato or Tripadvisor lookalike. The product's case for itself is ordinary and real: real Wikimedia Commons photography standing in for the restaurant's and its dishes' actual look, a full menu with photos and dish-level ratings, a photo carousel per listing, a full-screen photo viewer, and search/filter/sort that behave like a real discovery product (URL-addressable, combinable, applied immediately). Nothing is invented: no fabricated badges, no verified checkmarks, no reviewer avatars beyond an initial.

## Operating Context

A restaurant list (`/`) with left-hand filters, search, and sort; a restaurant page (`/restaurant/[id]`) with a photo gallery, sticky section nav (Overview / Menu / Photos / Reviews), menu with dish ratings, and a review composer that opens inline in the Reviews section; and `/credits`, which lists every photo's author, licence and source link. Browsing the list and tapping into a place is the primary path in. Visited on both desktop and phone; phone gets a bottom-sheet filter panel and a fixed "Write a review" button. There is exactly one Neon database, already bound to the live Vercel site — `.env.local` points straight at it, there is no separate local/dev branch. Every write path (post a review, rate a dish) must be exercised during development with temporary, in-memory data that never reaches a real POST to the API, removed before committing — a real review or dish rating is never submitted as a test.

## Capabilities and Constraints

Confirmed functionality: browse restaurants with live average, review count, price level, cuisine, area, a five-photo carousel and top menu items per listing; filter by cuisine, price, rating and vegetarian-only, with live counts, URL state, and removable chips; search restaurants and dishes with suggestions and match highlighting; sort by Recommended, Highest rated, Most reviewed, or Price; open a restaurant to see its photo gallery (full-screen viewer with keyboard/swipe), menu by category with per-dish rating and "Rate this dish", a rating-breakdown panel with filterable bars, and a review list with its own sort/filter/search; post a review (stars, comment, optional name) or a dish rating, both server-validated regardless of client checks. `restaurants`, `reviews`, `menu_items`, `dish_reviews` and `photos` are the tables; `restaurants.description`, `reviews.author_name` and `dish_reviews.author_name` are optional additions. No derived column ever stores an average, count, price level, or "recommended" rank — these are computed on every read. No login, no editing or deleting reviews.

## Brand Commitments

Name: "Zomato Lite" (teaching-project name, not a brand to design around, and never dressed as Zomato's or Tripadvisor's actual brand). Visual identity: a white, untinted page — colour comes from the food photography itself, with soft tints reserved for the review summary panel and selected/active states. Tokens: ink `#1b2e25`, muted text `#52635a`, leaf `#1f5b43` (buttons, links, focus), tint `#eef4ee`, hairline `#dfe6e0`, input border `#7b8b82`, star `#e3a32b` with outline `#b97a0a`, error `#9c3a30`. Figtree for all type (page title 40px/800 desktop, 30px on phone; section titles 26px/700; restaurant names 20px/700; body 16px; nothing smaller than 14px), Mukta Mahee as its fallback. 12px corners on photos, pill-shaped buttons and search, hairlines between listings rather than boxes around them. One consistent inline-SVG line-icon set, no emoji. Stars render halves, from a backend-computed `starValue` (average rounded to the nearest half). Avoid groups of three, gradients, glass effects, small-caps labels, cards nested inside cards, and stock marketing copy.

## Evidence on Hand

Ten restaurants, real to the database: Ludhiana Burrito (Sector 32, original, reviews untouched), Preet Da Dhaba, Noodle Nagar, Sector 32 Sushi, The Big Tikka, Copper Ladle (Sarabha Nagar), Idli Assembly (BRS Nagar), Wok Paper (Dugri), Slow Crust (Pakhowal Road), Kulfi Theory (Ghumar Mandi, deliberately has no reviews — its empty state is real, not staged). Fifty real photos downloaded from Wikimedia Commons (five per restaurant, licence/author/source recorded in `public/photos/credits.json` for `/credits`), chosen and visually checked for quality and licence compatibility; several map directly to a named menu dish. No invented reviews, prices, dish names, or badges — every number on screen is computed from real rows.

## Product Principles

1. Store facts, compute answers — ratings, counts, price level and "recommended" order are facts computed on every read, never cached as a column.
2. The frontend renders; it never calculates, sorts, or validates as the only check — every number on screen came pre-computed from the backend, and every write is re-validated server-side regardless of what the UI already prevented.
3. Photos lead, but the mechanism stays honest: a photo illustrates a real dish or place, never a stand-in for missing data, and a restaurant or dish with no photo still has to look deliberate.
4. Earn familiarity through density and comparability, in the mode of a real discovery product: filters, search, sort, and the restaurant page's structure should feel instantly legible, not experimental.
5. No invented content, ever. If a section feels sparse, that's solved with layout, type, and whitespace — never a fabricated reviewer, photo, price, or badge.

## Accessibility & Inclusion

Star picker and rating bars work as a radio group (arrow keys, screen-reader announcement of "`n` of 5 stars, `<word>`"), minimum 44px touch targets, visible focus rings, and `prefers-reduced-motion` support (fewer/gentler animations, not zero). Colour is never the only signal distinguishing filled from empty stars (filled stars carry a mustard-line outline, empty stars are outline-only) or selected from unselected filters. Search, filters, the photo viewer and the review composer are fully operable by keyboard. Light theme only, confirmed by the user.
