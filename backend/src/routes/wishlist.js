import { Router } from 'express';
import { pool } from '../lib/db.js';
import { badRequest, notFound } from '../lib/errors.js';
import { parsePositiveInt } from '../lib/format.js';
import { findProducts } from '../lib/products.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

async function productIds(userId) {
  const { rows } = await pool.query(
    'SELECT "productId" FROM wishlists WHERE "userId" = $1 ORDER BY id',
    [userId]
  );
  return rows.map((row) => row.productId);
}

async function assertProductExists(productId) {
  const { rows } = await pool.query('SELECT id FROM products WHERE id = $1', [productId]);
  if (!rows.length) throw notFound('المنتج غير موجود');
}

router.get('/', async (req, res) => {
  const products = await findProducts({
    where: 'p.id IN (SELECT "productId" FROM wishlists WHERE "userId" = $1)',
    params: [req.user.id],
    sort: 'newest',
    limit: 1000,
    offset: 0,
  });
  res.status(200).json({ products });
});

router.post('/:productId', async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  if (!productId) throw badRequest('معرف المنتج غير صالح');
  await assertProductExists(productId);

  await pool.query(
    `INSERT INTO wishlists ("userId", "productId")
     VALUES ($1, $2)
     ON CONFLICT ("userId", "productId") DO NOTHING`,
    [req.user.id, productId]
  );
  res.status(200).json({ message: 'تمت الإضافة إلى المفضلة', productIds: await productIds(req.user.id) });
});

router.delete('/:productId', async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  if (!productId) throw badRequest('معرف المنتج غير صالح');
  await pool.query(
    'DELETE FROM wishlists WHERE "userId" = $1 AND "productId" = $2',
    [req.user.id, productId]
  );
  res.status(200).json({ message: 'تمت الإزالة من المفضلة', productIds: await productIds(req.user.id) });
});

export default router;
