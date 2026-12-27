// Applies schema.sql then seed.sql to the database in DATABASE_URL.
// Run it with: npm run db:setup -- --reset
//
// This is a one-off local tool, not part of the deployed app. It exists so
// that creating the tables is a repeatable command rather than something you
// did once by hand and can never remember.
//
// IMPORTANT: schema.sql starts with DROP TABLE. Running this against the
// live database would erase every real review. That is why it refuses to
// run at all unless you pass --reset, and why it prints which database host
// it is about to touch before doing anything irreversible.

import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Is .env.local present?");
  process.exit(1);
}

const host = new URL(process.env.DATABASE_URL).host;
console.log(`Target database host: ${host}`);

if (!process.argv.includes("--reset")) {
  console.error(
    "\nRefusing to run: this script drops and recreates both tables.\n" +
      "Re-run with the --reset flag only once you have confirmed the host\n" +
      "above is a disposable database, never the one the live site reads.\n" +
      "    npm run db:setup -- --reset",
  );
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
