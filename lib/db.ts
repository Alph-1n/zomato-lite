import { neon } from "@neondatabase/serverless";

// One place where the app opens its connection to Neon, so that every API
// route talks to the database the same way.
//
// This is deliberately a function rather than a value created when the file
// loads. If DATABASE_URL is missing, we want the error to happen when a
// request comes in — with a readable message — not while Vercel is building.
export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}
