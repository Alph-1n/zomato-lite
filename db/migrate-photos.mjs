// Adds the photos table and its rows (from public/photos/credits.json),
// restaurant descriptions, and the menus + reviews for the four restaurants
// that never got one: Preet Da Dhaba, Noodle Nagar, Sector 32 Sushi, The
// Big Tikka. Ludhiana Burrito and Kulfi Theory's reviews are never touched.
//
// Safety: only ever INSERTs, CREATE TABLE IF NOT EXISTS, or an UPDATE
// guarded by "WHERE description IS NULL" (fills a blank, never overwrites a
// value). No DROP or DELETE anywhere in this file. Safe to run twice.
//
// Run with: npm run db:migrate-photos
// Must run after `npm run db:migrate` (needs menu_items to exist).

import { neon } from "@neondatabase/serverless";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Is .env.local present?");
  process.exit(1);
}

const host = new URL(process.env.DATABASE_URL).host;
console.log(`Target database host: ${host}`);
console.log("This script only adds rows or fills blank descriptions - it never drops, deletes, or overwrites a set value.\n");

const sql = neon(process.env.DATABASE_URL);

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
}

// ---------------------------------------------------------------------------
// Data

const DESCRIPTIONS = {
  "Ludhiana Burrito":
    "Tex-Mex wraps built around North Indian fillings - butter chicken, paneer bhurji, keema - rolled tawa-style instead of griddled. A quick-service counter near Sector 32, popular with the lunch crowd.",
  "Preet Da Dhaba":
    "A no-frills Punjabi dhaba in Model Town serving saag, parathas and thalis the way they're eaten at home. Known for its makkhan-heavy saag and all-you-can-ask-for lassi.",
  "Noodle Nagar":
    "An Indo-Chinese and dim sum counter in Civil Lines, built around a wok station and a steamer bank. Portions run generous and the dumpling plates turn over fast on weekend evenings.",
  "Sector 32 Sushi":
    "A small sushi counter inside Sector 32 plating nigiri, maki and sashimi to order rather than pre-cutting for a display case. Rice is seasoned fresh each service.",
  "The Big Tikka":
    "A tandoor-first grill house on Ferozepur Road specialising in skewered paneer, chicken and mutton cooked to order over coals. The sizzler platters are the table's centrepiece on weekend nights.",
  "Copper Ladle":
    "A North Indian restaurant in Sarabha Nagar built around slow-cooked gravies and tandoor classics. Dal makhani simmers overnight and the mutton rogan josh follows a Kashmiri recipe.",
  "Idli Assembly":
    "A South Indian breakfast-all-day spot in BRS Nagar serving dosas, idlis and filter coffee from an open kitchen. Batter is fermented in-house daily.",
  "Wok Paper":
    "An Indo-Chinese kitchen in Dugri serving wok-tossed noodles, Manchurian and starters straight off the flame. Both veg and non-veg versions of the classics get equal attention.",
  "Slow Crust":
    "A wood-fired pizzeria on Pakhowal Road baking Neapolitan-style pies to order. The oven runs hot enough that most pizzas are out in under three minutes.",
  "Kulfi Theory":
    "A dessert counter in Ghumar Mandi specialising in traditional kulfi, falooda and rabri. Recently opened, so its reviews are still unwritten.",
};

const MENUS = {
  "Preet Da Dhaba": [
    { category: "Mains", name: "Sarson da Saag with Makki di Roti", description: "Slow-cooked mustard greens finished with makkhan, served with hand-patted corn flatbread", price: 260, veg: true },
    { category: "Breakfast", name: "Aloo Paratha", description: "Whole wheat flatbread stuffed with spiced mashed potato, served with fresh butter", price: 140, veg: true },
    { category: "Mains", name: "Punjabi Thali", description: "A daily-changing combo of dal, sabzi, roti, rice, salad and pickle", price: 240, veg: true },
    { category: "Mains", name: "Chole Bhature", description: "Spiced chickpea curry with deep-fried leavened bread", price: 180, veg: true },
    { category: "Drinks", name: "Malai Lassi", description: "Thick churned yogurt drink topped with a layer of cream", price: 110, veg: true },
    { category: "Mains", name: "Rajma Chawal", description: "Red kidney beans simmered in a tomato-onion gravy, served with steamed rice", price: 190, veg: true },
    { category: "Mains", name: "Dal Tadka", description: "Yellow lentils tempered with cumin, garlic and dried red chilli", price: 170, veg: true },
    { category: "Starters", name: "Amritsari Fish", description: "Carom-seed battered fried fish fillets, a Punjabi dhaba staple", price: 320, veg: false },
    { category: "Breads", name: "Tandoori Roti", description: "Whole wheat bread baked in a clay tandoor", price: 30, veg: true },
    { category: "Dessert", name: "Gur Wali Kheer", description: "Rice pudding sweetened with jaggery instead of sugar", price: 90, veg: true },
  ],
  "Noodle Nagar": [
    { category: "Mains", name: "Chilli Garlic Noodles", description: "Wok-tossed noodles in a sharp garlic-chilli sauce with spring onion", price: 210, veg: true },
    { category: "Starters", name: "Steamed Dumplings", description: "Chicken-filled dumplings steamed to order, served with a chilli-vinegar dip", price: 220, veg: false },
    { category: "Starters", name: "Siu Mai", description: "Open-topped pork and prawn dumplings, steamed in a bamboo basket", price: 230, veg: false },
    { category: "Starters", name: "Pan-fried Dumplings", description: "Pleated dumplings pan-seared on one side for a crisp base", price: 240, veg: false },
    { category: "Starters", name: "Har Gow", description: "Translucent-skinned prawn dumplings, a dim sum classic", price: 250, veg: false },
    { category: "Starters", name: "Veg Manchurian (Dry)", description: "Fried vegetable balls tossed in a tangy soy-garlic glaze", price: 200, veg: true },
    { category: "Mains", name: "Schezwan Noodles", description: "Noodles wok-fried in a fiery Schezwan chilli sauce", price: 220, veg: true },
    { category: "Soup", name: "Hot and Sour Soup", description: "Classic Indo-Chinese soup balancing chilli heat and vinegar sourness", price: 150, veg: true },
    { category: "Mains", name: "Sesame Chicken", description: "Batter-fried chicken tossed in a sticky sesame-soy glaze", price: 280, veg: false },
    { category: "Starters", name: "Spring Rolls (4 pc)", description: "Crisp rolls filled with cabbage and carrot", price: 170, veg: true },
  ],
  "Sector 32 Sushi": [
    { category: "Platters", name: "Chef's Sushi Platter", description: "Chef's daily selection of nigiri, maki and sashimi on one plate", price: 650, veg: false },
    { category: "Nigiri", name: "Nigiri Selection", description: "Hand-pressed rice topped with a chef's choice of fish", price: 480, veg: false },
    { category: "Maki", name: "Vegetable Maki", description: "Rolled rice and nori filled with cucumber, avocado and pickled radish", price: 320, veg: true },
    { category: "Platters", name: "Sushi and Sashimi Platter", description: "A larger platter combining rolled sushi with sliced raw fish", price: 720, veg: false },
    { category: "Maki", name: "Prawn Tempura Roll", description: "Crisp tempura prawn rolled with rice and nori, finished with a light drizzle", price: 380, veg: false },
    { category: "Soup", name: "Miso Soup", description: "Fermented soybean broth with tofu, wakame and spring onion", price: 140, veg: true },
    { category: "Starters", name: "Edamame", description: "Steamed and salted young soybeans", price: 180, veg: true },
    { category: "Maki", name: "California Roll", description: "Rice-outside roll with crab stick, avocado and cucumber", price: 350, veg: false },
    { category: "Sashimi", name: "Salmon Sashimi", description: "Thinly sliced raw salmon, served chilled", price: 420, veg: false },
    { category: "Mains", name: "Chicken Teriyaki", description: "Grilled chicken glazed with a sweet soy teriyaki sauce", price: 390, veg: false },
  ],
  "The Big Tikka": [
    { category: "Starters", name: "Paneer Tikka", description: "Marinated paneer cubes char-grilled in the tandoor with peppers and onion", price: 280, veg: true },
    { category: "Starters", name: "Seekh Kebab", description: "Minced mutton skewers seasoned with ginger, garlic and garam masala", price: 320, veg: false },
    { category: "Mains", name: "Tandoori Chicken (Full)", description: "Whole chicken marinated overnight in yogurt and spices, char-grilled", price: 450, veg: false },
    { category: "Mains", name: "Paneer Tikka Sizzler", description: "Grilled paneer tikka served on a sizzling plate with vegetables", price: 350, veg: true },
    { category: "Starters", name: "Chicken Tikka", description: "Boneless chicken marinated in yogurt and spices, grilled in the tandoor", price: 340, veg: false },
    { category: "Starters", name: "Mutton Chaamp", description: "Marinated mutton rib chops, char-grilled over coals until charred at the edges", price: 420, veg: false },
    { category: "Starters", name: "Reshmi Kebab", description: "Creamy, mildly spiced chicken kebab finished with a silky marinade", price: 360, veg: false },
    { category: "Mains", name: "Dal Makhani", description: "Black lentils slow-cooked overnight with cream and a smoky tadka", price: 220, veg: true },
    { category: "Breads", name: "Garlic Naan", description: "Hand-stretched naan brushed with garlic butter", price: 70, veg: true },
    { category: "Starters", name: "Afghani Chicken Tikka", description: "Chicken marinated in a mild cream and cashew paste before grilling", price: 370, veg: false },
  ],
};

const RESTAURANT_REVIEWS = {
  "Preet Da Dhaba": [
    { rating: 5, comment: "Saag te makki di roti ਬਿਲਕੁਲ ਘਰ ਵਰਗਾ ਸਵਾਦ ਸੀ। Makkhan ਦੀ ਕੋਈ ਕਮੀ ਨਹੀਂ।", days: 20, author: "Jaspreet Dhillon" },
    { rating: 4, comment: "Chole bhature portion is huge, enough for two people easily.", days: 18, author: null },
    { rating: 5, comment: "Best malai lassi in Ludhiana, thick and not overly sweet.", days: 16, author: "Harman Gill" },
    { rating: 3, comment: "Thali was good but a bit oily overall.", days: 14, author: null },
    { rating: 4, comment: "Aloo paratha with a dollop of fresh butter - simple and done right.", days: 12, author: "Simarjeet Kaur" },
    { rating: 2, comment: "Service was inattentive on a weekday lunch, had to ask twice for water.", days: 10, author: "Rakesh Goyal" },
    { rating: 5, comment: "Rajma chawal here reminds me of my grandmother's cooking. High praise.", days: 8, author: null },
    { rating: 4, comment: "Amritsari fish was crisp outside, flaky inside. Didn't expect it from a dhaba menu.", days: 6, author: "Fiza Ahmed" },
    { rating: 5, comment: "ਇਹ ਢਾਬਾ ਪੰਜਾਬੀ ਖਾਣੇ ਲਈ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। ਦਾਲ ਤੜਕਾ ਸ਼ਾਨਦਾਰ ਸੀ।", days: 4, author: "Baljeet Singh" },
    { rating: 3, comment: "Decent food, nothing that stood out from other dhabas nearby.", days: 2, author: null },
    { rating: 4, comment: "Gur wali kheer for dessert was a nice, not-too-sweet finish.", days: 0, author: "Anita Suri" },
  ],
  "Noodle Nagar": [
    { rating: 4, comment: "Pan-fried dumplings had a great crisp bottom, filling was juicy.", days: 19, author: "Kabir Anand" },
    { rating: 5, comment: "Har gow was surprisingly authentic for a Ludhiana Indo-Chinese place.", days: 17, author: null },
    { rating: 3, comment: "Siu mai was a bit dry, could use more sauce on the side.", days: 15, author: "Reema Oberoi" },
    { rating: 5, comment: "Chilli garlic noodles are addictive - generous garlic, not overly oily.", days: 13, author: "Tanmay Bose" },
    { rating: 2, comment: "Ordered sesame chicken, arrived lukewarm after a 50 minute wait.", days: 11, author: null },
    { rating: 4, comment: "Steamed dumplings and hot and sour soup make a solid light meal.", days: 9, author: "Komal Thukral" },
    { rating: 4, comment: "Schezwan noodles have real heat, worth it if you like spicy food.", days: 7, author: null },
    { rating: 5, comment: "Veg manchurian dry is better than most of the city's veg Chinese joints.", days: 5, author: "Devika Pillai" },
    { rating: 3, comment: "Spring rolls were fine but unremarkable.", days: 3, author: null },
    { rating: 4, comment: "Good weekday lunch option in Civil Lines, quick turnaround.", days: 1, author: "Ankit Sehgal" },
  ],
  "Sector 32 Sushi": [
    { rating: 5, comment: "Nigiri selection was fresh, rice temperature was spot on.", days: 18, author: "Meera Krishnan" },
    { rating: 4, comment: "Chef's sushi platter is a good way to sample a bit of everything.", days: 16, author: null },
    { rating: 2, comment: "California roll had too much mayo, drowned out the crab flavour.", days: 14, author: "Nitin Chawla" },
    { rating: 5, comment: "Salmon sashimi here is the best I've had outside a metro city.", days: 12, author: "Saira Dsouza" },
    { rating: 3, comment: "Edamame was under-salted, everything else was good.", days: 10, author: null },
    { rating: 4, comment: "Prawn tempura roll has a nice crunch, sauce isn't overly sweet.", days: 8, author: "Harshita Rao" },
    { rating: 5, comment: "Small menu but everything on it is done well. Miso soup is a nice starter.", days: 6, author: null },
    { rating: 4, comment: "Sushi and sashimi platter is pricey but the quality justifies it for a special occasion.", days: 4, author: "Omkar Deshpande" },
    { rating: 3, comment: "Chicken teriyaki was decent, nothing special compared to the sushi here.", days: 2, author: null },
    { rating: 5, comment: "A genuinely good sushi counter in Ludhiana, didn't expect this quality.", days: 0, author: "Priyanka Suri" },
  ],
  "The Big Tikka": [
    { rating: 5, comment: "Seekh kebab is smoky and well-spiced, best in Ferozepur Road.", days: 20, author: "Gurbaaz Sandhu" },
    { rating: 4, comment: "Paneer tikka sizzler makes for a great shareable starter.", days: 18, author: null },
    { rating: 3, comment: "Tandoori chicken was good but slightly over-charred on one side.", days: 16, author: "Vineeta Chauhan" },
    { rating: 5, comment: "Mutton chaamp is incredible - proper char, well-rested meat.", days: 14, author: "Jaskaran Virk" },
    { rating: 2, comment: "Reshmi kebab was dry, expected more given the price.", days: 12, author: null },
    { rating: 4, comment: "Afghani chicken tikka has a nice creamy marinade, not too heavy.", days: 10, author: "Shalini Bedi" },
    { rating: 5, comment: "Dal makhani and garlic naan alongside the grills makes a complete meal.", days: 8, author: null },
    { rating: 4, comment: "Reliable tandoor spot, we order the paneer tikka every time.", days: 6, author: "Manav Oberoi" },
    { rating: 3, comment: "Chicken tikka was good but service was slow on a Friday night.", days: 4, author: "Ira Kapoor" },
    { rating: 5, comment: "Best grill house in the area, consistent quality over multiple visits.", days: 2, author: null },
    { rating: 4, comment: "Sizzler platter presentation is great, food stays hot till the end.", days: 0, author: "Rohit Malhotra" },
  ],
};

// Alt text for every downloaded photo - describes what it actually shows,
// written after looking at each one in the contact sheet
// (.impeccable/shots/contact-sheet/1440x900-full.png).
const ALT_TEXT = {
  "ludhiana-burrito-1.jpg": "Two kathi-style rolls filled with shredded carrot and onion, open at one end, on a metal plate",
  "ludhiana-burrito-2.jpg": "A whole wrapped burrito in a basket with tortilla chips, guacamole and salsa, plus a drink",
  "ludhiana-burrito-3.jpg": "Frankie rolls filled with corn and onion, wrapped in paper, arranged on a wooden board beside a corn cob and lime",
  "ludhiana-burrito-4.jpg": "A quesadilla cut into wedges with charred spots, chicken and vegetable filling visible at the edges",
  "ludhiana-burrito-5.jpg": "Kathi rolls filled with spiced paneer, onion and carrot, open at one end, on a purple plate",
  "copper-ladle-1.jpg": "Butter chicken in a deep orange gravy, garnished with chopped coriander, in a white oval dish",
  "copper-ladle-2.jpg": "A bowl of butter chicken drizzled with cream and coriander, served with fries and roti",
  "copper-ladle-3.jpg": "Triangular pieces of garlic naan with charred spots, on a foil-lined plate",
  "copper-ladle-4.jpg": "A flatbread baking on a long skewer inside a glowing clay tandoor",
  "copper-ladle-5.jpg": "Mutton rogan josh in a deep red gravy, garnished with almond slivers, served on a patterned plate",
  "idli-assembly-1.jpg": "Steamed idlis on a banana leaf, with bowls of sambar and coconut chutney, garnished with curry leaves",
  "idli-assembly-2.jpg": "A rolled dosa on a white plate lined with banana leaf, with small bowls of chutney and sambar",
  "idli-assembly-3.jpg": "Two steel tumblers of frothy filter coffee served on a dark counter",
  "idli-assembly-4.jpg": "Two golden fried vadas on an ornate silver plate, with a cup of chutney, fork, coriander and green chillies alongside",
  "idli-assembly-5.jpg": "A folded crisp dosa on a steel plate with chutney and sambar, beside a glass of lassi",
  "wok-paper-1.jpg": "Noodles tossed with peppers and spring onion, topped with sesame seeds, in a patterned bowl with chopsticks",
  "wok-paper-2.jpg": "Deep-fried paneer strips tossed with capsicum, onion and coriander in a dark chilli-garlic sauce",
  "wok-paper-3.jpg": "Fried vegetable Manchurian balls on toothpicks, tossed in a dark sauce, on a plate with a fork",
  "wok-paper-4.jpg": "Two whole fried spring rolls on a plate with shredded cabbage, parsley garnish and a dab of mustard",
  "wok-paper-5.jpg": "Noodles tossed with mushroom and carrot, served over a dark chilli sauce with tomatoes and peppers",
  "slow-crust-1.jpg": "A Neapolitan pizza with a charred puffy crust, topped with burrata, cherry tomatoes, basil and a pesto drizzle",
  "slow-crust-2.jpg": "A thin-crust pizza baking directly on the floor of a wood-fired oven beside burning logs",
  "slow-crust-3.jpg": "A margherita pizza with tomato sauce, mozzarella patches and basil leaves, on a wooden board",
  "slow-crust-4.jpg": "A pepperoni pizza with melted mozzarella on a decorative plate, with a pizza cutter alongside",
  "slow-crust-5.jpg": "A person holding a tomato-topped pizza on a wooden peel in front of a lit, arched wood-fired oven",
  "kulfi-theory-1.jpg": "A plain malai kulfi on a wooden stick, resting on a large green leaf",
  "kulfi-theory-2.jpg": "A ridged, molded kulfi drizzled with sauce and topped with shredded coconut and chilli flakes, with two spoons on a textured white plate",
  "kulfi-theory-3.jpg": "A tall glass of falooda layered with fruit, jelly and basil seeds, topped with a scoop of kulfi and a spoon",
  "kulfi-theory-4.jpg": "Sliced kulfi topped with pistachio and almond slivers and saffron strands, served on a bed of vermicelli on a floral plate",
  "kulfi-theory-5.jpg": "A glass of pink falooda-style dessert topped with chopped fruit and pomegranate seeds, with a spoon",
  "preet-da-dhaba-1.jpg": "Sarson da saag in a pink bowl topped with butter, served with two makki di roti on a patterned plate",
  "preet-da-dhaba-2.jpg": "A stack of parathas topped with butter, served with onion, green chillies and two cups of raita",
  "preet-da-dhaba-3.jpg": "A plate with papad, onion-tomato salad, two paneer curries, pickled onions and lime, naan visible at the edge",
  "preet-da-dhaba-4.jpg": "Two fried bhature with dark chole, onion, green chillies and lime on a compartment tray",
  "preet-da-dhaba-5.jpg": "A steel tumbler of frothy lassi with a wooden stirrer, on a green plate with a napkin",
  "noodle-nagar-1.jpg": "Noodles topped with chopped coriander, served with a side salad of tomato, cucumber, onion and lime, with chopsticks",
  "noodle-nagar-2.jpg": "Pleated steamed dumplings arranged in a round bamboo steamer basket",
  "noodle-nagar-3.jpg": "Open-topped yellow siu mai dumplings with visible filling, in a bamboo steamer",
  "noodle-nagar-4.jpg": "Pan-fried dumplings with golden-brown seared bottoms, on a paper plate",
  "noodle-nagar-5.jpg": "Translucent har gow dumplings in a bamboo steamer",
  "sector-32-sushi-1.jpg": "An assorted platter of nigiri, maki rolls and shrimp on a dark textured plate, with soy sauce and chopsticks nearby",
  "sector-32-sushi-2.jpg": "An assorted selection of nigiri, gunkan and eel sushi on a cloud-shaped dark plate, with pickled ginger and a bowl of miso soup",
  "sector-32-sushi-3.jpg": "Vegetable maki rolls filled with cucumber, carrot and avocado, garnished with wasabi and parsley",
  "sector-32-sushi-4.jpg": "A long platter combining sashimi, maki rolls, nigiri and tamago, with pickled ginger",
  "sector-32-sushi-5.jpg": "A tempura shrimp roll drizzled with sauce and sesame seeds on a bamboo leaf, beside tamago and salmon nigiri on a blue plate",
  "the-big-tikka-1.jpg": "Skewers of orange-marinated paneer, capsicum and onion grilling over charcoal",
  "the-big-tikka-2.jpg": "Three minced-meat seekh kebabs on long skewers, grilling over glowing coals",
  "the-big-tikka-3.jpg": "Charred tandoori chicken leg pieces garnished with coriander, on a white plate",
  "the-big-tikka-4.jpg": "Paneer tikka cubes with capsicum and onion on a sizzling cast-iron plate shaped like an animal, with a candle beside it",
  "the-big-tikka-5.jpg": "Boneless chicken tikka pieces garnished with coriander, on a steel plate with onion, tomato, cucumber, lime and mint chutney",
};

// ---------------------------------------------------------------------------
// 1. Schema

await sql`
  CREATE TABLE IF NOT EXISTS photos (
    id            SERIAL PRIMARY KEY,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
    menu_item_id  INTEGER REFERENCES menu_items(id),
    file          TEXT NOT NULL,
    alt           TEXT NOT NULL,
    position      INTEGER NOT NULL,
    author        TEXT NOT NULL,
    license       TEXT NOT NULL,
    source_url    TEXT NOT NULL
  )
`;
console.log("Table ready: photos");

const restaurantIdRows = await sql`SELECT id, name FROM restaurants`;
const restaurantIdByName = Object.fromEntries(restaurantIdRows.map((r) => [r.name, r.id]));

// 2. Descriptions - fills a blank only, never overwrites a set value

for (const [name, description] of Object.entries(DESCRIPTIONS)) {
  const restaurantId = restaurantIdByName[name];
  if (!restaurantId) {
    console.warn(`No restaurant id found for "${name}", skipping its description`);
    continue;
  }
  const result = await sql`
    UPDATE restaurants SET description = ${description}
    WHERE id = ${restaurantId} AND description IS NULL
    RETURNING id
  `;
  console.log(result.length > 0 ? `Description set for "${name}"` : `Description for "${name}" already set, skipped`);
}

// 3. Menus for the four restaurants that never got one

for (const [name, dishes] of Object.entries(MENUS)) {
  const restaurantId = restaurantIdByName[name];
  if (!restaurantId) {
    console.warn(`No restaurant id found for "${name}", skipping its menu`);
    continue;
  }
  const existing = await sql`SELECT COUNT(*)::int AS n FROM menu_items WHERE restaurant_id = ${restaurantId}`;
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

// 4. Reviews for the same four restaurants

for (const [name, reviews] of Object.entries(RESTAURANT_REVIEWS)) {
  const restaurantId = restaurantIdByName[name];
  if (!restaurantId) {
    console.warn(`No restaurant id found for "${name}", skipping its reviews`);
    continue;
  }
  const existing = await sql`SELECT COUNT(*)::int AS n FROM reviews WHERE restaurant_id = ${restaurantId}`;
  if (existing[0].n > 0) {
    console.log(`Reviews for "${name}" already seeded (${existing[0].n}), skipped`);
    continue;
  }
  await sql.transaction(
    reviews.map(
      (review) => sql`
        INSERT INTO reviews (restaurant_id, rating, comment, created_at, author_name)
        VALUES (${restaurantId}, ${review.rating}, ${review.comment}, ${daysAgo(review.days)}, ${review.author ?? null})
      `,
    ),
  );
  console.log(`Inserted ${reviews.length} reviews for "${name}"`);
}

// 5. Photos - one row per downloaded file, linked to its restaurant and,
// when the manifest named a dish, to that menu item.

const creditsPath = join(here, "..", "public", "photos", "credits.json");
const credits = JSON.parse(await readFile(creditsPath, "utf-8"));

const restaurantSlugToName = {
  "ludhiana-burrito": "Ludhiana Burrito",
  "copper-ladle": "Copper Ladle",
  "idli-assembly": "Idli Assembly",
  "wok-paper": "Wok Paper",
  "slow-crust": "Slow Crust",
  "kulfi-theory": "Kulfi Theory",
  "preet-da-dhaba": "Preet Da Dhaba",
  "noodle-nagar": "Noodle Nagar",
  "sector-32-sushi": "Sector 32 Sushi",
  "the-big-tikka": "The Big Tikka",
};

const menuItemRows = await sql`SELECT mi.id, mi.name, mi.restaurant_id FROM menu_items mi`;
const menuItemIdByKey = new Map(menuItemRows.map((row) => [`${row.restaurant_id}::${row.name}`, row.id]));

const existingPhotoCount = await sql`SELECT COUNT(*)::int AS n FROM photos`;
if (existingPhotoCount[0].n > 0) {
  console.log(`Photos already seeded (${existingPhotoCount[0].n} rows), skipped`);
} else {
  const rows = [];
  const unmatchedDishes = [];
  for (const credit of credits) {
    const restaurantName = restaurantSlugToName[credit.restaurantSlug];
    const restaurantId = restaurantIdByName[restaurantName];
    if (!restaurantId) {
      console.warn(`No restaurant id for slug "${credit.restaurantSlug}", skipping ${credit.localFile}`);
      continue;
    }
    let menuItemId = null;
    if (credit.dish) {
      menuItemId = menuItemIdByKey.get(`${restaurantId}::${credit.dish}`);
      if (!menuItemId) {
        unmatchedDishes.push(`${credit.localFile}: "${credit.dish}" at ${restaurantName}`);
        continue;
      }
    }
    const localFileName = credit.localFile.replace("/photos/", "");
    const alt = ALT_TEXT[localFileName] ?? `Photo of a dish at ${restaurantName}`;
    rows.push({
      restaurantId,
      menuItemId,
      file: credit.localFile,
      alt,
      position: credit.position,
      author: credit.author,
      license: credit.license,
      sourceUrl: credit.sourceUrl,
    });
  }

  if (unmatchedDishes.length > 0) {
    console.error("Refusing to insert photos: the following named dishes have no exact menu_items match:");
    for (const line of unmatchedDishes) console.error(`  ${line}`);
    console.error("Fix the dish name in public/photos/credits.json (or the menu) and re-run.");
    process.exit(1);
  }

  await sql.transaction(
    rows.map(
      (row) => sql`
        INSERT INTO photos (restaurant_id, menu_item_id, file, alt, position, author, license, source_url)
        VALUES (${row.restaurantId}, ${row.menuItemId}, ${row.file}, ${row.alt}, ${row.position}, ${row.author}, ${row.license}, ${row.sourceUrl})
      `,
    ),
  );
  console.log(`Inserted ${rows.length} photos`);
}

// ---------------------------------------------------------------------------
// Proof that Ludhiana Burrito's and Kulfi Theory's reviews were never touched

console.log("\nLudhiana Burrito's reviews (should be unchanged):");
console.table(
  await sql`
    SELECT rv.id, rv.rating, rv.comment, rv.created_at
    FROM reviews rv JOIN restaurants r ON r.id = rv.restaurant_id
    WHERE r.name = 'Ludhiana Burrito' ORDER BY rv.created_at
  `,
);
console.log("\nKulfi Theory's review count (should be 0):");
console.table(
  await sql`
    SELECT COUNT(*)::int AS n FROM reviews rv JOIN restaurants r ON r.id = rv.restaurant_id
    WHERE r.name = 'Kulfi Theory'
  `,
);

console.log("\nFinal row counts:");
console.table(
  await sql`
    SELECT
      (SELECT COUNT(*) FROM restaurants) AS restaurants,
      (SELECT COUNT(*) FROM reviews)     AS reviews,
      (SELECT COUNT(*) FROM menu_items)  AS menu_items,
      (SELECT COUNT(*) FROM dish_reviews) AS dish_reviews,
      (SELECT COUNT(*) FROM photos)      AS photos
  `,
);
