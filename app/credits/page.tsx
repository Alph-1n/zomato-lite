import type { Metadata } from "next";
import { getSql } from "@/lib/db";

export const metadata: Metadata = { title: "Photo credits - Zomato Lite" };
export const dynamic = "force-dynamic";

type CreditRow = {
  restaurant_name: string;
  file: string;
  alt: string;
  author: string;
  license: string;
  source_url: string;
};

async function loadCredits(): Promise<CreditRow[]> {
  const sql = getSql();
  return (await sql`
    SELECT r.name AS restaurant_name, p.file, p.alt, p.author, p.license, p.source_url
    FROM photos p
    JOIN restaurants r ON r.id = p.restaurant_id
    ORDER BY r.name, p.position
  `) as CreditRow[];
}

export default async function CreditsPage() {
  const credits = await loadCredits();

  const byRestaurant = new Map<string, CreditRow[]>();
  for (const credit of credits) {
    const bucket = byRestaurant.get(credit.restaurant_name);
    if (bucket) bucket.push(credit);
    else byRestaurant.set(credit.restaurant_name, [credit]);
  }

  return (
    <main className="mx-auto max-w-[800px] px-4 py-12 sm:px-6 lg:px-10">
      <h1 className="page-title text-ink">Photo credits</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-muted">
        Every photo on this site comes from Wikimedia Commons under a licence that requires
        attribution. This page lists the author, licence and source for each one.
      </p>

      <div className="mt-10 flex flex-col gap-10">
        {Array.from(byRestaurant.entries()).map(([restaurantName, photos]) => (
          <section key={restaurantName}>
            <h2 className="section-title text-ink">{restaurantName}</h2>
            <ul className="mt-3 flex flex-col divide-y divide-hairline">
              {photos.map((photo) => (
                <li key={photo.file} className="flex flex-col gap-1 py-3 text-[14px] text-muted sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="text-ink">{photo.alt}</span>
                  <span className="shrink-0">
                    {photo.author} · {photo.license} ·{" "}
                    <a
                      href={photo.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-leaf-text font-medium text-leaf underline underline-offset-2"
                    >
                      Source
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
