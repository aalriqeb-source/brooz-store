import { pool } from './db.js';
import { iso, toNumber } from './format.js';

const PRODUCT_SELECT = `
  SELECT p.id, p.name, p.slug, p.description, p.price, p.image, p.images,
         p.featured, p."ratingAvg", p."reviewsCount", p."createdAt",
         c.id AS "categoryId", c.name AS "categoryName", c.slug AS "categorySlug",
         COALESCE(
           json_agg(json_build_object('id', v.id, 'size', v.size, 'stock', v.stock) ORDER BY v.id)
             FILTER (WHERE v.id IS NOT NULL),
           '[]'::json
         ) AS variants,
         COALESCE(SUM(v.stock), 0)::int AS "totalStock"
  FROM products p
  JOIN categories c ON c.id = p."categoryId"
  LEFT JOIN product_variants v ON v."productId" = p.id
`;

const GROUP_BY = 'GROUP BY p.id, c.id';

const SORT_SQL = {
  newest: 'p."createdAt" DESC, p.id DESC',
  price_asc: 'p.price ASC, p.id ASC',
  price_desc: 'p.price DESC, p.id DESC',
  rating: 'p."ratingAvg" DESC, p."reviewsCount" DESC, p.id DESC',
};

/** Convert a joined product row into the exact API response shape. */
export function formatProduct(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: toNumber(row.price),
    image: row.image,
    images: Array.isArray(row.images) ? row.images : [],
    category: {
      id: row.categoryId,
      name: row.categoryName,
      slug: row.categorySlug,
    },
    featured: Boolean(row.featured),
    ratingAvg: toNumber(row.ratingAvg),
    reviewsCount: Number(row.reviewsCount) || 0,
    variants: (row.variants || []).map((variant) => ({
      id: variant.id,
      size: variant.size,
      stock: Number(variant.stock),
    })),
    totalStock: Number(row.totalStock) || 0,
    createdAt: iso(row.createdAt),
  };
}

export async function findProducts({ where = '', params = [], sort = 'newest', limit = 12, offset = 0 }) {
  const orderBy = SORT_SQL[sort] || SORT_SQL.newest;
  const queryParams = [...params, limit, offset];
  const { rows } = await pool.query(
    `${PRODUCT_SELECT} ${where ? `WHERE ${where}` : ''} ${GROUP_BY}
     ORDER BY ${orderBy} LIMIT $${queryParams.length - 1} OFFSET $${queryParams.length}`,
    queryParams
  );
  return rows.map(formatProduct);
}

export async function countProducts(where = '', params = []) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM products p JOIN categories c ON c.id = p."categoryId"
     ${where ? `WHERE ${where}` : ''}`,
    params
  );
  return rows[0].total;
}

export async function findProduct(idOrSlug) {
  const { rows } = await pool.query(
    `${PRODUCT_SELECT} WHERE (p.id::text = $1 OR p.slug = $1) ${GROUP_BY} LIMIT 1`,
    [idOrSlug]
  );
  return rows.length ? formatProduct(rows[0]) : null;
}

export async function findRelatedProducts(categoryId, productId, limit = 4) {
  const { rows } = await pool.query(
    `${PRODUCT_SELECT}
     WHERE p."categoryId" = $1 AND p.id <> $2
     ${GROUP_BY} ORDER BY p.id ASC LIMIT $3`,
    [categoryId, productId, limit]
  );
  return rows.map(formatProduct);
}
