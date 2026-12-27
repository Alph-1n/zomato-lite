// Adds menu_items and dish_reviews, and seeds five new restaurants with
// menus, reviews and a few dish ratings. Ludhiana Burrito and its existing
// reviews are never touched.
//
// Safety:
//   - Only ever INSERTs or CREATE TABLE IF NOT EXISTS. No DROP, DELETE, or
//     UPDATE anywhere in this file.
//   - Every insert is guarded by a check for what already exists, so
//     running this twice adds nothing a second time.
//   - Each restaurant's dishes, each restaurant's reviews, and the dish
//     ratings are each written as one atomic sql.transaction() batch, so a
//     crash partway through never leaves, say, 4 of a restaurant's 9
//     dishes inserted with no way to tell they're incomplete.
//
// Run with: npm run db:migrate

import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Is .env.local present?");
  process.exit(1);
}

const host = new URL(process.env.DATABASE_URL).host;
console.log(`Target database host: ${host}`);
console.log("This script only adds rows - it never drops, deletes, or edits anything.\n");

const sql = neon(process.env.DATABASE_URL);

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
}

// ---------------------------------------------------------------------------
// Data

const NEW_RESTAURANTS = [
  { name: "Copper Ladle", cuisine: "North Indian", area: "Sector 17" },
  { name: "Idli Assembly", cuisine: "South Indian", area: "Sector 8" },
  { name: "Wok Paper", cuisine: "Indo-Chinese", area: "Sector 22" },
  { name: "Slow Crust", cuisine: "Pizza", area: "Sector 10" },
  { name: "Kulfi Theory", cuisine: "Desserts", area: "Sector 35" },
];

const MENUS = {
  "Ludhiana Burrito": [
    { category: "Burritos", name: "Paneer Burrito", description: "Spiced paneer bhurji, rajma and salsa rolled in a tawa-warmed tortilla", price: 220, veg: true },
    { category: "Burritos", name: "Butter Chicken Burrito", description: "Shredded butter chicken, mint chutney and onions in a flour tortilla", price: 260, veg: false },
    { category: "Burritos", name: "Amritsari Kulcha Burrito", description: "Spiced potato filling wrapped burrito-style with kulcha-style masala", price: 230, veg: true },
    { category: "Burritos", name: "Keema Burrito", description: "Spiced minced mutton, caramelised onion and tamarind chutney", price: 270, veg: false },
    { category: "Bowls", name: "Chole Burrito Bowl", description: "Chickpea curry, rice, salsa and yogurt in a bowl, no tortilla", price: 210, veg: true },
    { category: "Wraps", name: "Tandoori Paneer Tikka Wrap", description: "Char-grilled paneer tikka rolled with mint mayo and onions", price: 200, veg: true },
    { category: "Sides", name: "Masala Fries", description: "Potato fries tossed in chaat masala with a tamarind drizzle", price: 120, veg: true },
    { category: "Drinks", name: "Sweet Lassi", description: "Traditional churned yogurt drink, lightly sweetened", price: 90, veg: true },
    { category: "Dessert", name: "Nutella Quesadilla", description: "Folded tortilla with Nutella and banana, grilled until crisp", price: 150, veg: true },
  ],
  "Copper Ladle": [
    { category: "Mains", name: "Butter Chicken", description: "Tender chicken in a creamy tomato-butter gravy, finished with kasuri methi", price: 320, veg: false },
    { category: "Mains", name: "Dal Makhani", description: "Black lentils slow-cooked overnight with cream and a smoky tadka", price: 240, veg: true },
    { category: "Mains", name: "Paneer Lababdar", description: "Paneer cubes in a rich onion-tomato gravy with a touch of cashew", price: 280, veg: true },
    { category: "Mains", name: "Mutton Rogan Josh", description: "Slow-braised mutton in a Kashmiri red chilli gravy", price: 380, veg: false },
    { category: "Tandoor", name: "Tandoori Chicken (Half)", description: "Marinated overnight in yogurt and spices, char-grilled", price: 310, veg: false },
    { category: "Breads", name: "Garlic Naan", description: "Hand-stretched naan brushed with garlic butter", price: 70, veg: true },
    { category: "Breads", name: "Laccha Paratha", description: "Multi-layered whole wheat flatbread, crisp at the edges", price: 60, veg: true },
    { category: "Rice", name: "Jeera Rice", description: "Basmati rice tempered with cumin and whole spices", price: 150, veg: true },
    { category: "Dessert", name: "Gulab Jamun (2 pc)", description: "Soft milk-solid dumplings soaked in rose-cardamom syrup", price: 90, veg: true },
  ],
  "Idli Assembly": [
    { category: "Breakfast", name: "Plain Idli (4 pc)", description: "Steamed rice-lentil cakes, served with sambar and two chutneys", price: 90, veg: true },
    { category: "Dosa", name: "Masala Dosa", description: "Crisp rice crepe filled with spiced potato masala", price: 130, veg: true },
    { category: "Dosa", name: "Mysore Masala Dosa", description: "Dosa spread with red chutney before the potato filling goes in", price: 150, veg: true },
    { category: "Breakfast", name: "Medu Vada (2 pc)", description: "Crisp lentil doughnuts, soft and fluffy inside", price: 80, veg: true },
    { category: "Breakfast", name: "Uttapam", description: "Thick rice-lentil pancake topped with onion and tomato", price: 120, veg: true },
    { category: "Breakfast", name: "Pongal", description: "Rice and moong dal cooked with pepper, cumin and ghee", price: 110, veg: true },
    { category: "Breakfast", name: "Rasam Vada", description: "Vadas soaked in tangy, peppery rasam until soft", price: 100, veg: true },
    { category: "Dessert", name: "Rava Kesari", description: "Semolina sweet cooked with ghee, sugar and saffron", price: 70, veg: true },
    { category: "Drinks", name: "Filter Coffee", description: "South Indian decoction coffee with frothed milk", price: 50, veg: true },
  ],
  "Wok Paper": [
    { category: "Starters", name: "Veg Manchurian (Gravy)", description: "Fried vegetable dumplings tossed in a tangy garlic-soy sauce", price: 220, veg: true },
    { category: "Starters", name: "Chicken Lollipop (6 pc)", description: "Frenched chicken wings, double-fried and tossed in chilli-garlic", price: 280, veg: false },
    { category: "Starters", name: "Spring Rolls (4 pc)", description: "Crisp rolls filled with cabbage and carrot", price: 160, veg: true },
    { category: "Starters", name: "Honey Chilli Potato", description: "Crisp potato fingers tossed in a sweet-spicy honey glaze", price: 200, veg: true },
    { category: "Mains", name: "Chicken Hakka Noodles", description: "Wok-tossed noodles with chicken, cabbage and spring onion", price: 240, veg: false },
    { category: "Mains", name: "Chilli Paneer (Dry)", description: "Paneer tossed with capsicum, onion and dark soy", price: 260, veg: true },
    { category: "Mains", name: "Schezwan Fried Rice", description: "Fiery Schezwan sauce wok-fried with egg and vegetables", price: 210, veg: true },
    { category: "Mains", name: "Dragon Chicken", description: "Chicken strips in a spicy Sichuan-style sauce with cashew", price: 290, veg: false },
    { category: "Soup", name: "Sweet Corn Soup", description: "Classic Indo-Chinese corn and vegetable soup", price: 140, veg: true },
  ],
  "Slow Crust": [
    { category: "Pizza", name: "Margherita", description: "San Marzano tomato, fresh mozzarella, basil", price: 299, veg: true },
    { category: "Pizza", name: "Pepperoni Classic", description: "Double pepperoni, mozzarella, oregano", price: 399, veg: false },
    { category: "Pizza", name: "Farmhouse", description: "Capsicum, onion, mushroom and sweet corn", price: 349, veg: true },
    { category: "Pizza", name: "Peri Peri Paneer", description: "Spiced paneer, peri peri drizzle, red onion", price: 369, veg: true },
    { category: "Pizza", name: "Chicken Tikka", description: "Tandoori chicken tikka, onion, mint mayo swirl", price: 429, veg: false },
    { category: "Pizza", name: "Four Cheese", description: "Mozzarella, cheddar, parmesan and a processed cheese blend", price: 389, veg: true },
    { category: "Pizza", name: "BBQ Chicken", description: "Smoky barbecue base, grilled chicken, red onion", price: 419, veg: false },
    { category: "Sides", name: "Garlic Bread Sticks", description: "Baked dough sticks with garlic butter and oregano", price: 149, veg: true },
    { category: "Dessert", name: "Choco Lava Pizza", description: "Dessert pizza base with molten chocolate centre", price: 249, veg: true },
  ],
  "Kulfi Theory": [
    { category: "Kulfi", name: "Malai Kulfi (Stick)", description: "Classic reduced-milk kulfi, lightly sweetened", price: 80, veg: true },
    { category: "Kulfi", name: "Kesar Pista Kulfi", description: "Saffron and pistachio kulfi, topped with slivered nuts", price: 110, veg: true },
    { category: "Kulfi", name: "Matka Kulfi", description: "Kulfi set and served in a small clay pot", price: 100, veg: true },
    { category: "Kulfi", name: "Rabri Kulfi", description: "Kulfi topped with thickened, sweetened milk", price: 120, veg: true },
    { category: "Kulfi", name: "Chocolate Kulfi", description: "Cocoa-infused kulfi with chocolate shavings", price: 110, veg: true },
    { category: "Kulfi", name: "Gulkand Kulfi", description: "Kulfi flavoured with sweet rose petal preserve", price: 110, veg: true },
    { category: "Kulfi", name: "Paan Kulfi", description: "Betel-leaf flavoured kulfi with gulkand and fennel", price: 120, veg: true },
    { category: "Kulfi", name: "Dry Fruit Kulfi", description: "Kulfi loaded with almonds, cashews and pistachios", price: 130, veg: true },
    { category: "Desserts", name: "Falooda", description: "Kulfi, vermicelli, rose syrup and basil seeds layered in a tall glass", price: 160, veg: true },
  ],
};

const RESTAURANT_REVIEWS = {
  "Copper Ladle": [
    { rating: 5, comment: "Best butter chicken in Sector 17, hands down. Rich without being heavy.", days: 9 },
    { rating: 4, comment: "Good food but the wait on a Saturday night was close to 40 minutes.", days: 7 },
    { rating: 3, comment: "Dal makhani was average, a bit too sweet for my taste.", days: 5 },
    { rating: 5, comment: "Mutton rogan josh was outstanding, proper Kashmiri flavour.", days: 3 },
    { rating: 4, comment: "Solid everyday North Indian spot. Naan could be hotter.", days: 1 },
  ],
  "Idli Assembly": [
    { rating: 5, comment: "Filter coffee here is the real deal. Dosa was crisp and generous.", days: 6 },
    { rating: 4, comment: "Good South Indian breakfast, a little salty on the sambar.", days: 4 },
    { rating: 5, comment: "Mysore masala dosa is addictive. Will be back every week.", days: 2 },
    { rating: 2, comment: "Service was slow and the idlis were cold when they arrived.", days: 0 },
  ],
  "Wok Paper": [
    { rating: 4, comment: "Chilli paneer had the right amount of heat. Portion is generous.", days: 8 },
    { rating: 3, comment: "Noodles were a bit oily but the flavour was decent.", days: 6 },
    { rating: 5, comment: "Chicken lollipops are the best in the area, crispy and well spiced.", days: 5 },
    { rating: 4, comment: "Honey chilli potato is a must try, perfectly balanced.", days: 3 },
    { rating: 2, comment: "Schezwan fried rice was way too spicy with no warning on the menu.", days: 2 },
    { rating: 5, comment: "Dragon chicken is incredible, ordering again next week.", days: 0 },
  ],
  "Slow Crust": [
    { rating: 5, comment: "Margherita tastes like something from a proper Italian place, not the usual delivery pizza.", days: 9 },
    { rating: 4, comment: "Pepperoni classic was good, crust could be a touch crispier.", days: 8 },
    { rating: 3, comment: "Pizza arrived lukewarm, taste was fine otherwise.", days: 6 },
    { rating: 5, comment: "Peri peri paneer pizza is unique and genuinely delicious.", days: 5 },
    { rating: 4, comment: "Choco lava pizza for dessert is a fun gimmick that actually works.", days: 4 },
    { rating: 1, comment: "Order was wrong twice in a row, very frustrating.", days: 2 },
    { rating: 4, comment: "BBQ chicken pizza is a solid weekend order.", days: 0 },
  ],
  // Kulfi Theory deliberately has none, so the empty state on the list and
  // the detail page is real, not staged.
};

const DISH_RATINGS = [
  { restaurant: "Copper Ladle", dish: "Butter Chicken", rating: 5, comment: "Exactly what butter chicken should taste like.", days: 8 },
  { restaurant: "Copper Ladle", dish: "Mutton Rogan Josh", rating: 5, comment: "Incredible depth of flavour.", days: 3 },
  { restaurant: "Idli Assembly", dish: "Masala Dosa", rating: 4, comment: "Crispy, with a generous potato filling.", days: 5 },
  { restaurant: "Idli Assembly", dish: "Filter Coffee", rating: 5, comment: "Best filter coffee in the area.", days: 2 },
  { restaurant: "Wok Paper", dish: "Chicken Lollipop (6 pc)", rating: 5, comment: "Perfectly spiced, not greasy at all.", days: 5 },
  { restaurant: "Wok Paper", dish: "Honey Chilli Potato", rating: 4, comment: "Great balance of sweet and spicy.", days: 2 },
  { restaurant: "Slow Crust", dish: "Margherita", rating: 5, comment: "Simple and done exactly right.", days: 8 },
  { restaurant: "Slow Crust", dish: "Peri Peri Paneer", rating: 4, comment: "Unexpectedly good combination.", days: 4 },
];

// ---------------------------------------------------------------------------
// 1. Schema - idempotent by construction (IF NOT EXISTS)

await sql`
  CREATE TABLE IF NOT EXISTS menu_items (
    id            SERIAL PRIMARY KEY,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
    category      TEXT NOT NULL,
    name          TEXT NOT NULL,
    description   TEXT NOT NULL,
    price_inr     INTEGER NOT NULL CHECK (price_inr > 0),
    is_veg        BOOLEAN NOT NULL
  )
`;
await sql`
  CREATE TABLE IF NOT EXISTS dish_reviews (
    id            SERIAL PRIMARY KEY,
    menu_item_id  INTEGER NOT NULL REFERENCES menu_items(id),
    rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`;
console.log("Tables ready: menu_items, dish_reviews");

// 2. Restaurants - guarded by name

for (const restaurant of NEW_RESTAURANTS) {
  const existing = await sql`SELECT id FROM restaurants WHERE name = ${restaurant.name}`;
  if (existing.length > 0) {
    console.log(`Restaurant "${restaurant.name}" already exists (id ${existing[0].id}), skipped`);
    continue;
  }
  const inserted = await sql`
    INSERT INTO restaurants (name, cuisine, area)
    VALUES (${restaurant.name}, ${restaurant.cuisine}, ${restaurant.area})
    RETURNING id
  `;
  console.log(`Inserted restaurant "${restaurant.name}" as id ${inserted[0].id}`);
}

const restaurantIdRows = await sql`
  SELECT id, name FROM restaurants WHERE name = ANY(${Object.keys(MENUS)})
`;
const restaurantIdByName = Object.fromEntries(restaurantIdRows.map((r) => [r.name, r.id]));

// 3. Menus - one atomic batch per restaurant, guarded by existing dish count

for (const [name, dishes] of Object.entries(MENUS)) {
  const restaurantId = restaurantIdByName[name];
  if (!restaurantId) {
    console.warn(`No restaurant id found for "${name}", skipping its menu`);
    continue;
  }
  const existing = await sql`
    SELECT COUNT(*)::int AS n FROM menu_items WHERE restaurant_id = ${restaurantId}
  `;
  if (existing[0].n > 0) {
    console.log(`Menu for "${name}" already seeded (${existing[0].n} dishes), skipped`);
    continue;
  }
  await sql.transaction(
    dishes.map(
      (dish) => sql`
        INSERT INTO menu_items (restaurant_id, category, name, description, price_inr, is_veg)
        VALUES (${restaurantId}, ${dish.category}, ${dish.name}, ${dish.description}, ${dish.price}, ${dish.veg})
      `,
    ),
  );
  console.log(`Inserted ${dishes.length} dishes for "${name}"`);
}

// 4. Restaurant reviews for the new restaurants - one atomic batch per
// restaurant, guarded by existing review count. Ludhiana Burrito is never
// touched here - it is not in RESTAURANT_REVIEWS at all.

for (const [name, reviews] of Object.entries(RESTAURANT_REVIEWS)) {
  const restaurantId = restaurantIdByName[name];
  if (!restaurantId) {
    console.warn(`No restaurant id found for "${name}", skipping its reviews`);
    continue;
  }
  const existing = await sql`
    SELECT COUNT(*)::int AS n FROM reviews WHERE restaurant_id = ${restaurantId}
  `;
  if (existing[0].n > 0) {
    console.log(`Reviews for "${name}" already seeded (${existing[0].n}), skipped`);
    continue;
  }
  await sql.transaction(
    reviews.map(
      (review) => sql`
        INSERT INTO reviews (restaurant_id, rating, comment, created_at)
        VALUES (${restaurantId}, ${review.rating}, ${review.comment}, ${daysAgo(review.days)})
      `,
    ),
  );
  console.log(`Inserted ${reviews.length} reviews for "${name}"`);
}

// 5. Dish ratings - guarded per dish (a dish that already has any rating is
// left alone), inserted as one atomic batch.

const dishIdRows = await sql`
  SELECT mi.id, mi.name AS dish_name, r.name AS restaurant_name
  FROM menu_items mi
  JOIN restaurants r ON r.id = mi.restaurant_id
`;
const dishIdByKey = new Map(
  dishIdRows.map((row) => [`${row.restaurant_name}::${row.dish_name}`, row.id]),
);

const dishRatingsToInsert = [];
for (const rating of DISH_RATINGS) {
  const menuItemId = dishIdByKey.get(`${rating.restaurant}::${rating.dish}`);
  if (!menuItemId) {
    console.warn(`Could not find dish "${rating.dish}" at "${rating.restaurant}", skipping`);
    continue;
  }
  const existing = await sql`SELECT id FROM dish_reviews WHERE menu_item_id = ${menuItemId}`;
  if (existing.length > 0) continue;
  dishRatingsToInsert.push({ ...rating, menuItemId });
}

if (dishRatingsToInsert.length > 0) {
  await sql.transaction(
    dishRatingsToInsert.map(
      (rating) => sql`
        INSERT INTO dish_reviews (menu_item_id, rating, comment, created_at)
        VALUES (${rating.menuItemId}, ${rating.rating}, ${rating.comment}, ${daysAgo(rating.days)})
      `,
    ),
  );
  console.log(`Inserted ${dishRatingsToInsert.length} dish ratings`);
} else {
  console.log("Dish ratings already seeded, skipped");
}

// ---------------------------------------------------------------------------
// Proof that Ludhiana Burrito's existing reviews were never touched

console.log("\nLudhiana Burrito's reviews (should be exactly the original ones):");
console.table(
  await sql`
    SELECT rv.id, rv.rating, rv.comment, rv.created_at
    FROM reviews rv
    JOIN restaurants r ON r.id = rv.restaurant_id
    WHERE r.name = 'Ludhiana Burrito'
    ORDER BY rv.created_at
  `,
);

console.log("\nFinal row counts:");
console.table(
  await sql`
    SELECT
      (SELECT COUNT(*) FROM restaurants)  AS restaurants,
      (SELECT COUNT(*) FROM reviews)      AS reviews,
      (SELECT COUNT(*) FROM menu_items)   AS menu_items,
      (SELECT COUNT(*) FROM dish_reviews) AS dish_reviews
  `,
);
