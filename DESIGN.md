---
name: Zomato Lite
description: A photo-led restaurant discovery site for Ludhiana - dense, comparable listings and real computed ratings, never a borrowed brand.
colors:
  ink: "#1b2e25"
  muted: "#52635a"
  leaf: "#1f5b43"
  tint: "#eef4ee"
  hairline: "#dfe6e0"
  input-border: "#7b8b82"
  star: "#e3a32b"
  star-outline: "#b97a0a"
  error: "#9c3a30"
  surface: "#ffffff"
typography:
  page-title:
    fontFamily: "Figtree, Mukta Mahee, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  section-title:
    fontFamily: "Figtree, Mukta Mahee, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.2
  restaurant-name:
    fontFamily: "Figtree, Mukta Mahee, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Figtree, Mukta Mahee, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Figtree, Mukta Mahee, sans-serif"
    fontSize: "14px"
    fontWeight: 400
rounded:
  photo: "12px"
  card: "16px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-primary-disabled:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
---

# Design System: Zomato Lite

## Overview

**Creative North Star: "The Corner Market"**

Zomato Lite borrows Tripadvisor's restaurant-page *layout patterns* - photos leading, listings dense enough to compare at a glance, filters on the left, a rich page per restaurant - without borrowing a single pixel of Tripadvisor's or Zomato's actual brand. The page reads like a corner food market's own stall-by-stall comparison, not a chain's storefront: a white, untinted ground that gets out of the way, real Wikimedia Commons photography standing in for the food, and colour that comes only from what's cooking, not from a brand wash laid over the top.

Every number on screen is a fact, computed fresh on every read - an average, a count, a price tier, a "Recommended" rank - never a derived column, never invented. Rejected explicitly: round rating bubbles, badges, a bright-green identity, gradients, glass, cards nested inside cards, and groups of three. The product earns trust through density and real photography, not through decoration a competitor could copy without the underlying mechanism.

**Key Characteristics:**
- White page, colour from the food
- Hairlines between listings, never boxes around them
- One inline-SVG line-icon set, no emoji
- Half-filled stars, rounded to the nearest 0.5 from a real average
- Figtree throughout, with Mukta Mahee as its silent fallback for Gurmukhi script

## Colors

A white, untinted page; colour is reserved for the food photography, one leaf-green accent, and a single warm star tone - nothing else carries colour.

### Primary / Neutral
- **Leaf** (`#1f5b43`): every button, link, focus ring, and selected state. The one accent colour in the system - used for action, never for decoration.
- **Ink** (`#1b2e25`): primary text - restaurant names, headings, body copy.
- **Muted** (`#52635a`): secondary text - cuisine/price/area lines, metadata, timestamps, counts.
- **Tint** (`#eef4ee`): the review-summary panel and selected/active backgrounds - the only place the page admits a colour wash, and even then a pale one.
- **Hairline** (`#dfe6e0`): dividers between listings and sections, replacing card borders entirely.
- **Input border** (`#7b8b82`): form fields and unfilled star outlines.
- **Surface** (`#ffffff`): the page itself, and every control that sits on it.

### Semantic
- **Star** (`#e3a32b`) with **star outline** (`#b97a0a`): the only place a second hue appears, reserved for ratings. Filled stars carry the outline stroke so the fill is never the only signal.
- **Error** (`#9c3a30`): validation and connection errors only.

### Named Rules
**The One Accent Rule.** Leaf green is the only colour with a job (action, focus, selection). If a second "important" colour starts creeping into buttons or links, that's drift, not a new need.

## Typography

**Body and display font:** Figtree (`next/font/google`), with Mukta Mahee as its fallback - not a stylistic choice but a functional one: Mukta Mahee is there so a review written in Gurmukhi script renders correctly instead of falling back to a font with no matching glyphs.

### Hierarchy
- **Page title** (800, 40px desktop / 30px phone, 1.12 line-height, -0.01em tracking): one per page - "Restaurants in Ludhiana", a restaurant's own name.
- **Section title** (700, 26px): Menu, Photos, Reviews, "Dishes people rate highest".
- **Restaurant name** (700, 20px): every listing row and the side-panel header.
- **Body** (400, 16px): descriptions, menu copy, review text.
- **Small** (400, 14px): metadata, counts, timestamps - the floor; nothing on the page goes smaller.

### Named Rules
**The 14px Floor Rule.** No text renders smaller than 14px anywhere, including counts and timestamps. Hierarchy comes from colour and weight below that size, never from shrinking further.

## Layout

Content runs up to 1200px wide, centred, with consistent horizontal padding (16px phone, 24px tablet, 40px desktop). The homepage is a 240px filter rail beside a fluid results column; the restaurant page is a fluid main column beside a 320px sticky side panel, collapsing to a single column with a fixed bottom action bar below the `lg` breakpoint (1024px). Listings separate on hairlines with generous vertical rhythm (28px between rows); dividers never become boxes. Photo carousels hold a 4:3 ratio on phone and a fixed 280×210 panel on desktop.

## Elevation & Depth

Flat. No shadows anywhere in the system - hierarchy comes from the hairline grid, whitespace, and the one tint colour, not from lifting surfaces off the page. The search overlay and photo viewer are the only exceptions, each sitting on a solid dark scrim (not a shadow) because they are genuinely modal.

**Shadow Vocabulary:** none in use. If a future component asks for one, treat that as a decision to make deliberately, not a default to reach for.

## Shapes

- **Photos:** 12px corners, always - the one shape rule that touches every photo on the site, from a 48px menu thumbnail to the full-bleed hero photo.
- **Buttons, search, chips, sort select:** fully pill-shaped (999px radius).
- **Panels** (review summary, side column, bottom sheet top edge): 16-24px corners, generous enough to read as soft without competing with photo corners.
- **Dividers:** 1px hairlines, never a border-and-shadow combination.

### Named Rules
**The Pill-or-Photo Rule.** A shape on this page is either a 12px photo corner or a pill - there is no third radius in active use. A new component reaching for 8px or 20px is drifting from the system.

## Components

**Buttons.** Pill-shaped, leaf-green fill with white text when primary; white fill with a hairline border for secondary actions. Press feedback is a 140ms `scale(0.97)` on an actual pointer press only, never on keyboard activation. Disabled state swaps the fill to the tint colour and the text to muted - no opacity fade.

**Photo carousel.** A listing's five photos in a 12px-corner frame: hover/focus reveals left/right arrow buttons on a white-90%-opacity disc, dots sit centred at the bottom, and only the first photo loads until the visitor actually interacts with it. Clicking the photo opens the restaurant; the arrows and dots are structurally outside that link, so using them never navigates.

**Filter controls.** Checkboxes are a 18px leaf-filled square with a white check mark; the rating control is a true radio group (arrow-key navigable) with a leaf-filled dot. Every row is at least 44px tall for touch, with live counts cross-filtered against every other active filter, and a group whose count would hit zero disappears entirely rather than showing an empty, unusable list.

**Star rating.** A custom SVG path rendered three ways: full (star fill with a star-outline stroke), half (a linear-gradient split fill), and empty (outline only, input-border stroke) - so the difference survives colour blindness and greyscale. The interactive picker is a real ARIA radiogroup with roving tabindex and a live-region announcement of the picked word ("4 of 5 stars, Very good").

**Review composer.** Opens inline at the top of the Reviews section. The comment and name fields reveal via a `grid-template-rows` transition once a rating is picked (250ms, the system's strong ease-out), never before. A visible close control lets a visitor back out without submitting; the in-progress draft survives a refresh via sessionStorage, cleared only on a successful post. The one deliberately bigger motion moment in the app: posting plays a 280ms scale+fade entrance on the confirmation, reduced to a 150ms opacity fade under `prefers-reduced-motion`.

**Dish row.** A photo when one exists; otherwise a tinted 80px square carrying the veg (green circle) or non-veg (maroon triangle) mark at a larger size, so a photo-less dish still looks deliberate rather than broken.

## Do's and Don'ts

### Do:
- **Do** compute every average, count, price tier, and "Recommended" rank at read time; never store one as a column.
- **Do** keep the page white and untinted; let food photography carry the colour.
- **Do** use the 44px minimum touch target on every interactive control, including filter checkboxes and header icons.
- **Do** gate every transform-based animation behind `prefers-reduced-motion`, replacing movement with a shorter opacity fade rather than removing feedback entirely.
- **Do** give a photo-less dish or restaurant a deliberate tinted placeholder with the veg/non-veg mark - never a blank box.

### Don't:
- **Don't** use Zomato's or Tripadvisor's actual name, logo, owl mark, round rating bubbles, badges, or bright green - the layout pattern is borrowed, the brand never is.
- **Don't** add a shadow, a gradient, or a glass effect anywhere - the system is flat by deliberate choice.
- **Don't** add a second accent colour; leaf green is the only colour with a job.
- **Don't** show more than one "Write a review" entry point at once on a given viewport once the composer is already open.
- **Don't** invent a reviewer, a photo, a price, or a badge to fill a sparse-looking section - solve sparseness with layout, type, and whitespace instead.
