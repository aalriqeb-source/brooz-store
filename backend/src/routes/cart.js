import { Router } from 'express';
import { pool, withTransaction } from '../lib/db.js';
import { badRequest, conflict, notFound } from '../lib/errors.js';
import { parsePositiveInt, round2, toNumber } from '../lib/format.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

export async function getCart(userId) {
  const { rows } = await pool.query(
    `SELECT ci.id, ci."variantId", ci.quantity,
            p.id AS "productId", p.name, p.slug, p.price, p.image,
            v.size, v.stock
     FROM cart_items ci
     JOIN product_variants v ON v.id = ci."variantId"
     JOIN products p ON p.id = v."productId"
     WHERE ci."userId" = $1
     ORDER BY ci.id`,
    [userId]
  );

  const items = rows.map((row) => ({
    id: row.id,
    variantId: row.variantId,
    quantity: row.quantity,
    product: {
      id: row.productId,
      name: row.name,
      slug: row.slug,
      price: toNumber(row.price),
      image: row.image,
    },
    variant: { size: row.size, stock: row.stock },
    subtotal: round2(toNumber(row.price) * row.quantity),
  }));

  return {
    items,
    total: round2(items.reduce((sum, item) => sum + item.subtotal, 0)),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

async function variantStock(variantId) {
  const { rows } = await pool.query('SELECT stock FROM product_variants WHERE id = $1', [variantId]);
  if (!rows.length) throw notFound('المقاس غير موجود');
  return rows[0].stock;
}

router.get('/', async (req, res) => {
  res.status(200).json(await getCart(req.user.id));
});

router.post('/sync', async (req, res) => {
  const items = req.body?.items;
  if (!Array.isArray(items)) throw badRequest('قائمة السلة غير صالحة');

  const normalized = items.map((item) => {
    const variantId = parsePositiveInt(item?.variantId);
    const quantity = Number(item?.quantity);
    if (!variantId) throw badRequest('معرف المقاس غير صالح');
    if (!Number.isInteger(quantity) || quantity <= 0) throw badRequest('الكمية غير صالحة');
    return { variantId, quantity };
  });

  await withTransaction(async (client) => {
    await client.query('DELETE FROM cart_items WHERE "userId" = $1', [req.user.id]);
    for (const item of normalized) {
      const { rows } = await client.query(
        'SELECT stock FROM product_variants WHERE id = $1 FOR UPDATE',
        [item.variantId]
      );
      if (!rows.length) throw notFound('أحد المقاسات غير موجود');
      const quantity = Math.min(item.quantity, rows[0].stock);
      if (quantity <= 0) continue;
      await client.query(
        `INSERT INTO cart_items ("userId", "variantId", quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT ("userId", "variantId")
         DO UPDATE SET quantity = EXCLUDED.quantity, "updatedAt" = now()`,
        [req.user.id, item.variantId, quantity]
      );
    }
  });

  res.status(200).json({ cart: await getCart(req.user.id) });
});

router.post('/', async (req, res) => {
  const variantId = parsePositiveInt(req.body?.variantId);
  if (!variantId) throw badRequest('معرف المقاس غير صالح');
  const requested = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);
  if (!Number.isInteger(requested) || requested <= 0) throw badRequest('الكمية غير صالحة');

  const stock = await variantStock(variantId);
  if (stock <= 0) throw conflict('هذا المقاس نفد من المخزون');
  const quantity = Math.min(requested, stock);

  await pool.query(
    `INSERT INTO cart_items ("userId", "variantId", quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT ("userId", "variantId")
     DO UPDATE SET
       quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, $4),
       "updatedAt" = now()`,
    [req.user.id, variantId, quantity, stock]
  );

  res.status(200).json({ cart: await getCart(req.user.id) });
});

router.put('/:variantId', async (req, res) => {
  const variantId = parsePositiveInt(req.params.variantId);
  if (!variantId) throw badRequest('معرف المقاس غير صالح');
  const quantity = Number(req.body?.quantity);
  if (!Number.isInteger(quantity)) throw badRequest('الكمية غير صالحة');

  const stock = await variantStock(variantId);

  if (quantity <= 0) {
    await pool.query('DELETE FROM cart_items WHERE "userId" = $1 AND "variantId" = $2', [req.user.id, variantId]);
  } else {
    await pool.query(
      `INSERT INTO cart_items ("userId", "variantId", quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT ("userId", "variantId")
       DO UPDATE SET quantity = EXCLUDED.quantity, "updatedAt" = now()`,
      [req.user.id, variantId, Math.min(quantity, stock)]
    );
  }

  res.status(200).json({ cart: await getCart(req.user.id) });
});

router.delete('/:variantId', async (req, res) => {
  const variantId = parsePositiveInt(req.params.variantId);
  if (!variantId) throw badRequest('معرف المقاس غير صالح');
  await pool.query('DELETE FROM cart_items WHERE "userId" = $1 AND "variantId" = $2', [req.user.id, variantId]);
  res.status(200).json({ cart: await getCart(req.user.id) });
});

export default router;
