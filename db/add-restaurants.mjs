// Adds a handful of additional restaurants so the homepage has something to
// list, like a real Zomato or Swiggy home screen. Only ever INSERTs, never
// drops or edits anything - safe to run against the live database, and
// safe to run twice (skips any name that already exists).
//
// Run with: npm run db:add-restaurants

import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Is .env.local present?");
  process.exit(1);
}

const host = new URL(process.env.DATABASE_URL).host;
console.log(`Target database host: ${host}`);

const sql = neon(process.env.DATABASE_URL);

const NEW_RESTAURANTS = [
  { name: "Preet Da Dhaba", cuisine: "Punjabi", area: "Model Town" },
  { name: "Noodle Nagar", cuisine: "Chinese", area: "Civil Lines" },
  { name: "Sector 32 Sushi", cuisine: "Japanese", area: "Sector 32" },
  { name: "The Big Tikka", cuisine: "Indian", area: "Ferozepur Road" },
];

for (const restaurant of NEW_RESTAURANTS) {
  const existing = await sql`
    SELECT id FROM restaurants WHERE name = ${restaurant.name}
  `;
  if (existing.length > 0) {
    console.log(`Skipping "${restaurant.name}" - already exists as id ${existing[0].id}`);
    continue;
  }
  const inserted = await sql`
    INSERT INTO restaurants (name, cuisine, area)
    VALUES (${restaurant.name}, ${restaurant.cuisine}, ${restaurant.area})
    RETURNING id
  `;
  console.log(`Inserted "${restaurant.name}" as id ${inserted[0].id}`);
}

console.log("\nAll restaurants now:");
console.table(await sql`SELECT id, name, cuisine, area FROM restaurants ORDER BY id`);
