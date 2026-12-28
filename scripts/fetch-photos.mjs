// Downloads the restaurant/dish photos from Wikimedia Commons into
// public/photos/, and records author, licence and source link for every
// file into public/photos/credits.json (read by /credits and the photos
// migration). Safe to re-run: skips any file already on disk.
//
// Run with: node scripts/fetch-photos.mjs

import { writeFile, mkdir, access } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "photos");
const USER_AGENT =
  "ZomatoLiteDemo/1.0 (educational Next.js teaching project; contact: alphinvargheese077@gmail.com)";

// restaurant -> ordered list of Commons filenames. First entry is the main
// photo. `dish` names the menu item the photo illustrates, when one is given.
const MANIFEST = {
  "ludhiana-burrito": [
    { file: "Kolkata Rolls.jpg" },
    { file: "Burrito al pastor - Bacalar QR.jpg" },
    { file: "Aloo Corn Frankie Roll.jpg" },
    { file: "Chicken quesadilla - Massachusetts.jpg" },
    { file: "Paneer kathi roll homemade.jpg", dish: "Paneer Burrito" },
  ],
  "copper-ladle": [
    { file: "Chicken makhani.jpg", dish: "Butter Chicken" },
    { file: "Butter Chicken, City Grill Kottayam.jpg" },
    { file: "Butter Naan 2.jpg", dish: "Garlic Naan" },
    { file: "Naan Flatbread inside Tandoor 03.jpg" },
    { file: "Rogan Josh.JPG", dish: "Mutton Rogan Josh" },
  ],
  "idli-assembly": [
    { file: "Idli Sambar-Noida-UP-SP004.jpg", dish: "Plain Idli (4 pc)" },
    { file: "Masala dosa 01.jpg", dish: "Masala Dosa" },
    {
      file:
        "South Indian filter coffee served in traditional stainless steel davara and tumbler at Rameshwaram Cafe in Bengaluru Airport, India.jpg",
      dish: "Filter Coffee",
    },
    { file: "Medu Vadas.JPG", dish: "Medu Vada (2 pc)" },
    { file: "Masala Dosa in Banana Leaf with Chutney.jpg", dish: "Mysore Masala Dosa" },
  ],
  "wok-paper": [
    { file: "Hakka Noodles.JPG", dish: "Veg Hakka Noodles" },
    { file: "Paneer Chilli, Bengaluru (2026) 02.jpg", dish: "Chilli Paneer (Dry)" },
    { file: "Gobi Manchurian.jpg", dish: "Veg Manchurian (Gravy)" },
    { file: "Spring roll 001.jpg", dish: "Spring Rolls (4 pc)" },
    { file: "Paneer Chilli with Hakka Noodels.JPG" },
  ],
  "slow-crust": [
    { file: "Pizza Napoletana Contemporanea.jpg" },
    { file: "Wood Oven Pizza.jpg" },
    { file: "Margherita Originale.JPG", dish: "Margherita" },
    { file: "Pizza Tradición Napolitana.jpg", dish: "Pepperoni Classic" },
    { file: "Pizza baking in Wood-fired oven.jpg" },
  ],
  "kulfi-theory": [
    { file: "Kulfi ice-cream.jpg", dish: "Malai Kulfi (Stick)" },
    { file: "Kulfi de pistatxo.jpg", dish: "Kesar Pista Kulfi" },
    { file: "Falooda Homemade.JPG", dish: "Falooda" },
    { file: "Punjabi Kulfi.JPG", dish: "Dry Fruit Kulfi" },
    { file: "Falooda of salem.jpg" },
  ],
  "preet-da-dhaba": [
    { file: "Makka di roti sarso ka saag with makkhan.jpg", dish: "Sarson da Saag with Makki di Roti" },
    { file: "\"Amazing Aloo Paratha and Lovely Lassi\".jpg", dish: "Aloo Paratha" },
    { file: "Punjabi Thalli.jpg", dish: "Punjabi Thali" },
    { file: "Chole Bhature 3.jpg", dish: "Chole Bhature" },
    { file: "Lassi with malai and barfi.jpg", dish: "Malai Lassi" },
  ],
  "noodle-nagar": [
    { file: "Hakka Noodles Veg.jpg", dish: "Chilli Garlic Noodles" },
    { file: "Dumplings at East Vic Park 2018.jpg", dish: "Steamed Dumplings" },
    { file: "Yellow dim sum in steamer basket.jpg", dish: "Siu Mai" },
    { file: "Aberdeen Bafang Dumpling food 18-01-2026.jpg", dish: "Pan-fried Dumplings" },
    { file: "Three dim sum in steamer basket.jpg", dish: "Har Gow" },
  ],
  "sector-32-sushi": [
    { file: "Sushi platter, Nikko, Japan.jpg", dish: "Chef's Sushi Platter" },
    {
      file: "Shichifuku Nigiri Sushi at Tsukiji Tamasushi, Wing Takanawa (20230802203124).jpg",
      dish: "Nigiri Selection",
    },
    {
      file: "Fresh and delicious maki roll from Phengphian Laogumnerd Cuisine.jpg",
      dish: "Vegetable Maki",
    },
    { file: "Sushi Sashimi Medium Platter - Yama-ya (2570349350).jpg", dish: "Sushi and Sashimi Platter" },
    { file: "Sky Terrace Sushi Bar - July 2021 - Sarah Stierch 5.jpg", dish: "Prawn Tempura Roll" },
  ],
  "the-big-tikka": [
    { file: "Paneer Tikka Kabab.JPG", dish: "Paneer Tikka" },
    { file: "Seekh Kebabs on Fire.JPG", dish: "Seekh Kebab" },
    { file: "Food-Tandoori-Chicken-3.jpg", dish: "Tandoori Chicken (Full)" },
    { file: "Paneer Tikka (2172840954).jpg", dish: "Paneer Tikka Sizzler" },
    { file: "Chicken Tikka in oven.jpg", dish: "Chicken Tikka" },
  ],
};

function slugForFile(restaurantSlug, index) {
  return `${restaurantSlug}-${index + 1}.jpg`;
}

function stripHtml(value) {
  if (!value) return "";
  return value.replace(/<[^>]*>/g, "").trim();
}

async function fileExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function fetchImageInfo(filename) {
  const title = `File:${filename}`;
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", title);
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|size|extmetadata");
  url.searchParams.set("iiurlwidth", "1280");
  url.searchParams.set("format", "json");

  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`API error ${res.status} for ${filename}`);
  const data = await res.json();
  const pages = data.query?.pages ?? {};
  const page = Object.values(pages)[0];
  if (!page || page.missing !== undefined || !page.imageinfo) {
    return null;
  }
  const info = page.imageinfo[0];
  const meta = info.extmetadata ?? {};
  return {
    thumbUrl: info.thumburl ?? info.url,
    width: info.thumbwidth ?? info.width,
    height: info.thumbheight ?? info.height,
    author: stripHtml(meta.Artist?.value) || "Unknown author",
    licenseShortName: stripHtml(meta.LicenseShortName?.value) || "See source",
    sourceUrl: page.descriptionurl ?? info.descriptionurl,
  };
}

async function downloadTo(url, destPath) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Download failed ${res.status} for ${url}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(destPath, buffer);
  return buffer.length;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const credits = [];
  const failures = [];
  let downloaded = 0;
  let skipped = 0;

  for (const [restaurantSlug, photos] of Object.entries(MANIFEST)) {
    for (let i = 0; i < photos.length; i++) {
      const { file, dish } = photos[i];
      const localName = slugForFile(restaurantSlug, i);
      const destPath = path.join(OUT_DIR, localName);

      if (await fileExists(destPath)) {
        skipped++;
        console.log(`Skip (already on disk): ${localName}`);
        continue;
      }

      try {
        const info = await fetchImageInfo(file);
        if (!info) {
          failures.push({ restaurantSlug, index: i, file, reason: "not found on Commons" });
          console.warn(`NOT FOUND: ${file} (${restaurantSlug} #${i + 1})`);
          continue;
        }
        const bytes = await downloadTo(info.thumbUrl, destPath);
        credits.push({
          restaurantSlug,
          position: i + 1,
          isMain: i === 0,
          dish: dish ?? null,
          localFile: `/photos/${localName}`,
          commonsFile: file,
          author: info.author,
          license: info.licenseShortName,
          sourceUrl: info.sourceUrl,
        });
        downloaded++;
        console.log(`Downloaded ${localName} <- ${file} (${bytes} bytes, ${info.licenseShortName}, by ${info.author})`);
      } catch (err) {
        failures.push({ restaurantSlug, index: i, file, reason: String(err.message ?? err) });
        console.error(`ERROR on ${file}: ${err.message ?? err}`);
      }

      await sleep(400);
    }
  }

  // Merge with any existing credits.json so a partial re-run doesn't lose
  // previously-recorded entries.
  const creditsPath = path.join(OUT_DIR, "credits.json");
  let existingCredits = [];
  if (await fileExists(creditsPath)) {
    existingCredits = JSON.parse(await (await import("node:fs/promises")).readFile(creditsPath, "utf-8"));
  }
  const merged = [...existingCredits.filter((c) => !credits.some((n) => n.localFile === c.localFile)), ...credits];
  merged.sort((a, b) => a.restaurantSlug.localeCompare(b.restaurantSlug) || a.position - b.position);
  await writeFile(creditsPath, JSON.stringify(merged, null, 2));

  console.log(`\nDownloaded ${downloaded}, skipped ${skipped} already present, ${failures.length} failed.`);
  if (failures.length > 0) {
    console.log("\nFailures (need a manual Commons replacement):");
    for (const f of failures) {
      console.log(`  ${f.restaurantSlug} #${f.index + 1} "${f.file}": ${f.reason}`);
    }
  }
}

main();
