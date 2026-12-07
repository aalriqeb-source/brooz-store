-- Brooz Store schema (PostgreSQL). Safe to run repeatedly.
-- All business tables live in the public schema.

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS city text;

CREATE TABLE IF NOT EXISTS categories (
  id serial PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  image text,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

-- Normalize databases created before the column name was quoted.
ALTER TABLE categories ADD COLUMN IF NOT EXISTS "createdAt" timestamptz NOT NULL DEFAULT now();
ALTER TABLE categories DROP COLUMN IF EXISTS createdat;

CREATE TABLE IF NOT EXISTS products (
  id serial PRIMARY KEY,
  "categoryId" integer NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  price numeric(10,2) NOT NULL DEFAULT 0,
  image text,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  "ratingAvg" numeric(2,1) NOT NULL DEFAULT 0,
  "reviewsCount" integer NOT NULL DEFAULT 0,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_variants (
  id serial PRIMARY KEY,
  "productId" integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size text NOT NULL,
  stock integer NOT NULL DEFAULT 0,
  sku text,
  UNIQUE ("productId", size)
);

CREATE TABLE IF NOT EXISTS cart_items (
  id serial PRIMARY KEY,
  "userId" integer NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "variantId" integer NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("userId", "variantId")
);

CREATE TABLE IF NOT EXISTS orders (
  id serial PRIMARY KEY,
  "userId" integer NOT NULL REFERENCES "User"(id),
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  discount numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  "shippingAddress" text,
  city text,
  phone text,
  notes text,
  "promoCode" text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id serial PRIMARY KEY,
  "orderId" integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  "variantId" integer NOT NULL,
  "productName" text,
  "productImage" text,
  size text,
  "unitPrice" numeric(10,2) NOT NULL DEFAULT 0,
  quantity integer NOT NULL DEFAULT 1,
  subtotal numeric(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS reviews (
  id serial PRIMARY KEY,
  "userId" integer NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "productId" integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("userId", "productId")
);

CREATE TABLE IF NOT EXISTS wishlists (
  id serial PRIMARY KEY,
  "userId" integer NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "productId" integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("userId", "productId")
);

CREATE TABLE IF NOT EXISTS promo_codes (
  id serial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  "discountPercent" integer NOT NULL CHECK ("discountPercent" BETWEEN 1 AND 100),
  active boolean NOT NULL DEFAULT true,
  "expiresAt" timestamptz
);

CREATE INDEX IF NOT EXISTS "idx_products_category" ON products ("categoryId");
CREATE INDEX IF NOT EXISTS "idx_products_created" ON products ("createdAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_variants_product" ON product_variants ("productId");
CREATE INDEX IF NOT EXISTS "idx_cart_user" ON cart_items ("userId");
CREATE INDEX IF NOT EXISTS "idx_orders_user" ON orders ("userId");
CREATE INDEX IF NOT EXISTS "idx_order_items_order" ON order_items ("orderId");
CREATE INDEX IF NOT EXISTS "idx_reviews_product" ON reviews ("productId");
CREATE INDEX IF NOT EXISTS "idx_wishlists_user" ON wishlists ("userId");
