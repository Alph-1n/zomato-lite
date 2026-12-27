// Applies schema.sql then seed.sql to the Neon database in DATABASE_URL.
// Run it with: npm run db:setup
//
// This is a one-off local tool, not part of the deployed app. It exists so
// that creating the tables is a repeatable command rather than something you
// did once by hand and can never remember.

import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Is .env.local present?");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

// Neon's HTTP driver sends one statement per request, so split the file.
function statementsFrom(fileName) {
  return readFileSync(join(here, fileName), "utf8")
    .split(";")
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.replace(/--.*$/gm, "").trim().length > 0);
}

async function run(fileName) {
  for (const statement of statementsFrom(fileName)) {
    await sql.query(statement);
  }
  console.log(`applied ${fileName}`);
}

await run("schema.sql");
await run("seed.sql");

console.log("\nrestaurants");
console.table(await sql`SELECT * FROM restaurants`);

console.log("\nreviews");
console.table(await sql`SELECT * FROM reviews ORDER BY created_at`);
