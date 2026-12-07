import { Router } from 'express';
import { pool, withTransaction } from '../lib/db.js';
import { badRequest, conflict, notFound } from '../lib/errors.js';
import { iso, parsePositiveInt, slugify } from '../lib/format.js';
import { countProducts, findProduct, findProducts, findRelatedProducts } from '../lib/products.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

function buildFilters(query = {}) {
  const conditions = [];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    conditions.push(sql.replace('?', `$${params.length}`));
  };

  const search = String(query.search ?? '').trim();
  if (search) {
    params.push(`%${search}%`);
    conditions.push(
      `(p.name ILIKE $${params.length} OR p.slug ILIKE $${params.length} OR p.description ILIKE $${params.length})`
    );
  }

  const category = String(query.category ?? '').trim();
  if (category) {
    if (/^\d+$/.test(category)) add('p."categoryId" = ?', Number(category));
    else add('c.slug = ?', category);
  }

  const size = String(query.size ?? '').trim();
  if (size) {
    add(
      'EXISTS (SELECT 1 FROM product_variants sv WHERE sv."productId" = p.id AND sv.size = ? AND sv.stock > 0)',
      size
    );
  }

  for (const [key, operator] of [['minPrice', '>='], ['maxPrice', '<=']]) {
    const raw = query[key];
    if (raw === undefined || raw === '') continue;
    const value = Number(raw);
    if (Number.isFinite(value)) add(`p.price ${operator} ?`, value);
  }

  return { where: conditions.join(' AND '), params };
}

function normalizeVariants(value) {
  if (!Array.isArray(value)) throw badRequest('المقاسات غير صالحة');
  const seen = new Set();
  return value.map((variant) => {
    const size = typeof variant?.size === 'string' ? variant.size.trim() : '';
    const stock = Number(variant?.stock);
    if (!size) throw badRequest('يرجى إدخال المقاس');
    if (!Number.isInteger(stock) || stock < 0) throw badRequest('المخزون يجب أن يكون رقماً صحيحاً غير سالب');
    if (seen.has(size)) throw badRequest('المقاس مكرر');
    seen.add(size);
    return { size, stock };
  });
}

function parseProductBody(body, isUpdate) {
  const has = (key) => Object.prototype.hasOwnProperty.call(body ?? {}, key);

  if (!isUpdate && typeof body?.name !== 'string') {
    throw badRequest('يرجى إدخال اسم المنتج');
  }
  if (has('name') && !String(body?.name ?? '').trim()) throw badRequest('يرجى إدخال اسم المنتج');

  let price;
  if (!isUpdate || has('price')) {
    price = Number(body?.price);
    if (!Number.isFinite(price) || price < 0) throw badRequest('السعر غير صالح');
  }

  let categoryId;
  if (!isUpdate || has('categoryId')) {
    categoryId = Number(body?.categoryId);
    if (!Number.isInteger(categoryId) || categoryId <= 0) throw badRequest('القسم غير صالح');
  }

  const images = has('images') && Array.isArray(body.images)
    ? body.images.filter((image) => typeof image === 'string')
    : [];

  return {
    name: has('name') ? String(body.name).trim() : undefined,
    slug: has('slug') && String(body.slug ?? '').trim()
      ? String(body.slug).trim()
      : has('name') ? slugify(body.name) : undefined,
    description: has('description') ? String(body.description ?? '').trim() : undefined,
    price,
    categoryId,
    image: has('image') ? String(body.image ?? '').trim() : undefined,
    images,
    hasImages: has('images'),
    featured: has('featured') ? Boolean(body.featured) : undefined,
    variants: has('variants') ? normalizeVariants(body.variants) : undefined,
  };
}

async function syncVariants(client, productId, variants, slug) {
  const keepIds = [];
  for (const variant of variants) {
    const { rows } = await client.query(
      `INSERT INTO product_variants ("productId", size, stock, sku)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT ("productId", size) DO UPDATE SET stock = EXCLUDED.stock
       RETURNING id`,
      [productId, variant.size, variant.stock, `${slug}-${variant.size}`.toUpperCase()]
    );
    keepIds.push(rows[0].id);
  }
  await client.query(
    'DELETE FROM product_variants WHERE "productId" = $1 AND NOT (id = ANY($2::int[]))',
    [productId, keepIds]
  );
}

router.get('/', async (req, res) => {
  const { where, params } = buildFilters(req.query);
  const sort = ['newest', 'price_asc', 'price_desc', 'rating'].includes(req.query.sort)
    ? req.query.sort
    : 'newest';
  const page = parsePositiveInt(req.query.page, 1);
  const limit = Math.min(parsePositiveInt(req.query.limit, 12), 100);
  const offset = (page - 1) * limit;

  const total = await countProducts(where, params);
  const products = await findProducts({ where, params, sort, limit, offset });

  res.status(200).json({
    products,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

router.get('/:id/reviews', async (req, res) => {
  const found = await pool.query('SELECT id FROM products WHERE id::text = $1 OR slug = $1', [req.params.id]);
  if (!found.rows.length) throw notFound('المنتج غير موجود');

  const { rows } = await pool.query(
    `SELECT r.id, r.rating, r.comment, r."createdAt", u.name AS "userName"
     FROM reviews r JOIN "User" u ON u.id = r."userId"
     WHERE r."productId" = $1
     ORDER BY r."createdAt" DESC, r.id DESC`,
    [found.rows[0].id]
  );
  res.status(200).json({
    reviews: rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      createdAt: iso(row.createdAt),
      user: { name: row.userName },
    })),
  });
});

router.post('/:id/reviews', authenticate, async (req, res) => {
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw badRequest('التقييم يجب أن يكون بين 1 و 5');
  }
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';

  const found = await pool.query('SELECT id FROM products WHERE id::text = $1 OR slug = $1', [req.params.id]);
  if (!found.rows.length) throw notFound('المنتج غير موجود');
  const productId = found.rows[0].id;

  const review = await withTransaction(async (client) => {
    const inserted = await client.query(
      `INSERT INTO reviews ("userId", "productId", rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT ("userId", "productId") DO NOTHING
       RETURNING id, rating, comment, "createdAt"`,
      [req.user.id, productId, rating, comment]
    );
    if (!inserted.rows.length) throw conflict('لقد قمت بتقييم هذا المنتج مسبقاً');

    await client.query(
      `UPDATE products SET
         "ratingAvg" = COALESCE((SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE "productId" = $1), 0),
         "reviewsCount" = (SELECT COUNT(*)::int FROM reviews WHERE "productId" = $1)
       WHERE id = $1`,
      [productId]
    );
    return inserted.rows[0];
  });

  res.status(201).json({
    review: {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: iso(review.createdAt),
      user: { name: req.user.name },
    },
  });
});

router.get('/:id', async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) throw notFound('المنتج غير موجود');
  const related = await findRelatedProducts(product.category.id, product.id);
  res.status(200).json({ product: { ...product, related } });
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  const data = parseProductBody(req.body, false);
  const category = await pool.query('SELECT id FROM categories WHERE id = $1', [data.categoryId]);
  if (!category.rows.length) throw badRequest('القسم غير موجود');

  const id = await withTransaction(async (client) => {
    const inserted = await client.query(
      `INSERT INTO products ("categoryId", name, slug, description, price, image, images, featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
       RETURNING id`,
      [
        data.categoryId, data.name, data.slug ?? slugify(data.name), data.description ?? '',
        data.price, data.image ?? '', JSON.stringify(data.images), data.featured ?? false,
      ]
    );
    const productId = inserted.rows[0].id;
    const slug = data.slug ?? slugify(data.name);
    await syncVariants(client, productId, data.variants ?? [], slug);
    return productId;
  });

  const product = await findProduct(id);
  res.status(201).json({ product });
});

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('معرف المنتج غير صالح');

  const existingResult = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
  if (!existingResult.rows.length) throw notFound('المنتج غير موجود');
  const existing = existingResult.rows[0];
  const data = parseProductBody(req.body, true);

  const name = data.name ?? existing.name;
  const slug = data.slug ?? existing.slug;
  const categoryId = data.categoryId ?? existing.categoryId;
  const price = data.price ?? Number(existing.price);
  const description = data.description ?? existing.description ?? '';
  const image = data.image ?? existing.image ?? '';
  const images = data.hasImages ? data.images : (existing.images ?? []);
  const featured = data.featured ?? existing.featured;
  const variants = data.variants ?? [];

  const category = await pool.query('SELECT id FROM categories WHERE id = $1', [categoryId]);
  if (!category.rows.length) throw badRequest('القسم غير موجود');
  const duplicate = await pool.query('SELECT id FROM products WHERE slug = $1 AND id <> $2', [slug, id]);
  if (duplicate.rows.length) throw conflict('هذا المعرّف مستخدم لمنتج آخر');

  await withTransaction(async (client) => {
    await client.query(
      `UPDATE products SET "categoryId" = $1, name = $2, slug = $3, description = $4,
         price = $5, image = $6, images = $7::jsonb, featured = $8
       WHERE id = $9`,
      [categoryId, name, slug, description, price, image, JSON.stringify(images), featured, id]
    );
    if (data.variants !== undefined) {
      await syncVariants(client, id, variants, slug);
    }
  });

  const product = await findProduct(id);
  res.status(200).json({ product });
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('معرف المنتج غير صالح');
  const existing = await pool.query('SELECT id FROM products WHERE id = $1', [id]);
  if (!existing.rows.length) throw notFound('المنتج غير موجود');
  await pool.query('DELETE FROM products WHERE id = $1', [id]);
  res.status(200).json({ message: 'تم حذف المنتج بنجاح' });
});

export default router;
