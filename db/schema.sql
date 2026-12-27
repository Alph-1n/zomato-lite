-- The shape of our data. Four tables, nothing more.
-- Note what is NOT here: no average_rating column, no latest_review column,
-- no stored dish average. Those are results, not facts. We compute them at
-- read time.

DROP TABLE IF EXISTS dish_reviews;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS restaurants;

CREATE TABLE restaurants (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  cuisine   TEXT NOT NULL,
  area      TEXT NOT NULL
);

CREATE TABLE reviews (
  id            SERIAL PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- A dish belongs to one restaurant. Its rating is never derived here - see
-- dish_reviews below for why it is a separate table from reviews.
CREATE TABLE menu_items (
  id            SERIAL PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
  category      TEXT NOT NULL,
  name          TEXT NOT NULL,
  description   TEXT NOT NULL,
  price_inr     INTEGER NOT NULL CHECK (price_inr > 0),
  is_veg        BOOLEAN NOT NULL
);

CREATE TABLE dish_reviews (
  id            SERIAL PRIMARY KEY,
  menu_item_id  INTEGER NOT NULL REFERENCES menu_items(id),
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
