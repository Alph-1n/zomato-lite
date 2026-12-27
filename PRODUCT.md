# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 15 (App Router, TypeScript), Tailwind CSS 4, Neon Postgres queried with raw SQL via `@neondatabase/serverless`. No ORM, no UI or state library. Deployed on Vercel.

## Users

Two kinds of visitor to one restaurant's page: someone deciding whether to trust Ludhiana Burrito, who reads the rating and the reviews; and someone who just ate there, who wants to leave a review in under a minute. Diaspora and Punjabi-speaking reviewers are an explicit, confirmed audience — reviews may be written in Gurmukhi script.

## Product Purpose

A minimal, real restaurant-review product built as a teaching example: the two screens, two APIs, and two database tables a review site actually needs. It exists to demonstrate that ratings and counts are computed at read time from stored facts, never stored as derived columns. Success is a page that works like production software and that a product manager can trace end to end.

## Positioning

Nobody else fuses a Punjabi folk-embroidery motif (phulkari) with a review's rating: posting a review visibly stitches one geometric flower into a cloth band, more petals filled for a higher rating. The band shows the most recent 48 reviews, oldest to newest (by explicit backend contract — never more, never a different set) — a literal, truthful picture of recent activity, not decoration a competitor could copy without the underlying mechanism, and not a claim to show every review ever left.

## Operating Context

Single restaurant, single page per review target (`/restaurant/[id]`), single-purpose composer (`/review/[restaurantId]`). No navigation beyond these two routes and the home redirect. Visited on both desktop and phone; the composer is used standing in or just after leaving the restaurant, often on a phone.

## Capabilities and Constraints

Confirmed functionality: write a review (rating 1-5, comment), read the restaurant page (average rating, total count, rating breakdown with percentages, latest review highlighted, filter by star rating, sort newest/oldest/highest/lowest). No login, no reviewer names, no editing or deleting reviews, no photos, no restaurant list or search. `restaurants` and `reviews` are the only two tables; there is no `average_rating` or similar derived column, by explicit constraint. Two Neon databases are in play this session: production (bound to the live Vercel site) and a `redesign` branch (local development, disposable test data including long-form and Punjabi-language reviews). Vercel preview deployments read the production database and must never receive a posted test review.

## Brand Commitments

Name: "Zomato Lite" (teaching-project name, not a product brand to design around). Restaurant: Ludhiana Burrito, Indian cuisine, Sector 32. Visual identity is phulkari: geometric straight-stitch flowers on plain cloth, bright thread on neutral ground, rendered only in a mustard-field palette (soft greens and mustard, no harsh contrast between large areas, no black blocks, no saturated red). Typefaces are pinned: Baloo Paaji 2 for display/headings, Mukta Mahee for body — both chosen because they render Gurmukhi correctly, not for their Latin appearance alone.

## Evidence on Hand

Live data in both databases: restaurant "Ludhiana Burrito" (Indian, Sector 32) with real review rows (rating, comment, timestamp) seeded earlier in this project. No photos, prices, dish names, opening hours, or "verified" badges exist anywhere in the data, and none may be invented.

## Product Principles

1. Store facts, compute answers — ratings are facts, averages and breakdowns are computed on every read, never cached as a column.
2. The frontend renders; it never calculates, sorts, or validates as the only check — every number on screen came pre-computed from the backend, and every write is re-validated server-side regardless of what the UI already prevented.
3. The rating mechanism is the visual identity. Phulkari isn't skin applied to a generic review site; the cloth band is a direct, honest rendering of `reviews` rows, and it must stay truthful if the data changes.
4. Earn familiarity outside the one signature moment. This is an Operate-mode surface: standard review-site conventions (star picker, sort, filter, breakdown bars) should feel instantly legible; ambition is spent on the stitching moment, not scattered across every control.
5. No invented content, ever. If the page feels sparse, that's solved with layout, type, and whitespace — never a fabricated reviewer, photo, price, or badge.

## Accessibility & Inclusion

Star picker must work as a radio group (arrow keys, screen-reader announcement of "`n` of 5 stars, `<word>`"), minimum 44px touch targets, visible focus rings, and `prefers-reduced-motion` support (fewer/gentler animations, not zero). Colour is never the only signal distinguishing filled from empty stars (filled stars carry a mustard-line outline, empty stars are outline-only). Light theme only, confirmed by the user.
