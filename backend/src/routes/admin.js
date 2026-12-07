import { Router } from 'express';
import { pool } from '../lib/db.js';
import { badRequest, notFound } from '../lib/errors.js';
import { toNumber } from '../lib/format.js';
import { formatOrderSummary, getOrderById, listOrderRows } from '../lib/orders.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

const ALLOWED_STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

function adminOrder(row) {
  return {
    ...formatOrderSummary(row),
    userId: row.userId,
    userName: row.userName,
    subtotal: toNumber(row.subtotal),
    discount: toNumber(row.discount),
  };
}

router.get('/orders', async (_req, res) => {
  const rows = await listOrderRows();
  res.status(200).json({ orders: rows.map(adminOrder) });
});

router.patch('/orders/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('معرف الطلب غير صالح');
  const status = typeof req.body?.status === 'string' ? req.body.status.trim().toUpperCase() : '';
  if (!ALLOWED_STATUSES.includes(status)) {
    throw badRequest('حالة الطلب غير صالحة');
  }

  const existing = await pool.query('SELECT id FROM orders WHERE id = $1', [id]);
  if (!existing.rows.length) throw notFound('الطلب غير موجود');

  await pool.query('UPDATE orders SET status = $1, "updatedAt" = now() WHERE id = $2', [status, id]);
  const order = await getOrderById(id);
  res.status(200).json({ order });
});

router.get('/summary', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS "ordersCount", COALESCE(SUM(total), 0) AS "totalSales" FROM orders`
  );
  const { rows: lowStock } = await pool.query(
    'SELECT COUNT(*)::int AS "lowStockCount" FROM product_variants WHERE stock <= 5'
  );
  const { rows: products } = await pool.query(
    'SELECT COUNT(*)::int AS "productsCount" FROM products'
  );
  const recent = await listOrderRows('', [], pool, 5);

  res.status(200).json({
    ordersCount: rows[0].ordersCount,
    totalSales: toNumber(rows[0].totalSales),
    lowStockCount: lowStock[0].lowStockCount,
    productsCount: products[0].productsCount,
    recentOrders: recent.map(adminOrder),
  });
});

export default router;
