import { Router } from 'express';
import { pool } from '../lib/db.js';
import { badRequest, conflict, notFound } from '../lib/errors.js';
import { iso, slugify } from '../lib/format.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

function categoryPayload(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name) throw badRequest('يرجى إدخال اسم القسم');
  return {
    name,
    slug: (typeof body?.slug === 'string' && body.slug.trim()) ? body.slug.trim() : slugify(name),
    description: typeof body?.description === 'string' ? body.description.trim() : '',
    image: typeof body?.image === 'string' ? body.image.trim() : '',
  };
}

function formatCategory(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: row.image,
  };
}

router.get('/', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT c.id, c.name, c.slug, c.description, c.image,
            COUNT(p.id)::int AS "productCount"
     FROM categories c
     LEFT JOIN products p ON p."categoryId" = c.id
     GROUP BY c.id
     ORDER BY c.id`
  );
  res.status(200).json({
    categories: rows.map((row) => ({ ...formatCategory(row), productCount: Number(row.productCount) })),
  });
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  const data = categoryPayload(req.body);
  const { rows } = await pool.query(
    `INSERT INTO categories (name, slug, description, image)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (slug) DO UPDATE
       SET name = EXCLUDED.name, description = EXCLUDED.description, image = EXCLUDED.image
     RETURNING id, name, slug, description, image, "createdAt"`,
    [data.name, data.slug, data.description, data.image]
  );
  const category = rows[0];
  res.status(201).json({
    category: { ...formatCategory(category), createdAt: iso(category.createdAt) },
  });
});

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('معرف القسم غير صالح');

  const existing = await pool.query('SELECT id FROM categories WHERE id = $1', [id]);
  if (!existing.rows.length) throw notFound('القسم غير موجود');

  const data = categoryPayload(req.body);
  const { rows } = await pool.query(
    `UPDATE categories SET name = $1, slug = $2, description = $3, image = $4
     WHERE id = $5
     RETURNING id, name, slug, description, image, "createdAt"`,
    [data.name, data.slug, data.description, data.image, id]
  );
  const category = rows[0];
  res.status(200).json({
    category: { ...formatCategory(category), createdAt: iso(category.createdAt) },
  });
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('معرف القسم غير صالح');

  const existing = await pool.query('SELECT id FROM categories WHERE id = $1', [id]);
  if (!existing.rows.length) throw notFound('القسم غير موجود');

  const inUse = await pool.query('SELECT COUNT(*)::int AS count FROM products WHERE "categoryId" = $1', [id]);
  if (inUse.rows[0].count > 0) {
    throw conflict('لا يمكن حذف قسم يحتوي على منتجات');
  }

  await pool.query('DELETE FROM categories WHERE id = $1', [id]);
  res.status(200).json({ message: 'تم حذف القسم بنجاح' });
});

export default router;
