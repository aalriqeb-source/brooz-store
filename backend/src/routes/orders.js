import { Router } from 'express';
import { withTransaction } from '../lib/db.js';
import { badRequest, conflict, forbidden, notFound } from '../lib/errors.js';
import { round2, toNumber } from '../lib/format.js';
import { formatOrderSummary, getOrderById, listOrderRows } from '../lib/orders.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.post('/', async (req, res) => {
  const shippingAddress = typeof req.body?.shippingAddress === 'string' ? req.body.shippingAddress.trim() : '';
  const city = typeof req.body?.city === 'string' ? req.body.city.trim() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : null;
  const promoCode = typeof req.body?.promoCode === 'string' && req.body.promoCode.trim()
    ? req.body.promoCode.trim().toUpperCase()
    : null;

  if (!shippingAddress || !city || !phone) {
    throw badRequest('يرجى إدخال عنوان الشحن والمدينة ورقم الجوال');
  }

  const orderId = await withTransaction(async (client) => {
    // Lock the cart and variant rows so stock cannot be sold twice concurrently.
    const { rows: items } = await client.query(
      `SELECT ci."variantId", ci.quantity, v.size, v.stock,
              p.name AS "productName", p.image AS "productImage", p.price AS "unitPrice"
       FROM cart_items ci
       JOIN product_variants v ON v.id = ci."variantId"
       JOIN products p ON p.id = v."productId"
       WHERE ci."userId" = $1
       FOR UPDATE OF ci, v`,
      [req.user.id]
    );

    if (!items.length) throw badRequest('السلة فارغة، أضف منتجات قبل إتمام الطلب');

    for (const item of items) {
      if (item.quantity > item.stock) {
        throw conflict(`المخزون غير كافٍ للمنتج: ${item.productName}`);
      }
    }

    const subtotal = round2(items.reduce((sum, item) => sum + toNumber(item.unitPrice) * item.quantity, 0));
    let discount = 0;

    if (promoCode) {
      const { rows: promos } = await client.query(
        `SELECT "discountPercent" FROM promo_codes
         WHERE code = $1 AND active = true
           AND ("expiresAt" IS NULL OR "expiresAt" > now())`,
        [promoCode]
      );
      if (!promos.length) throw badRequest('كود الخصم غير صالح أو منتهي');
      discount = round2(subtotal * promos[0].discountPercent / 100);
    }
    const total = round2(subtotal - discount);

    const inserted = await client.query(
      `INSERT INTO orders ("userId", status, subtotal, discount, total,
                           "shippingAddress", city, phone, notes, "promoCode")
       VALUES ($1, 'PENDING', $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [req.user.id, subtotal, discount, total, shippingAddress, city, phone, notes, promoCode]
    );
    const id = inserted.rows[0].id;

    for (const item of items) {
      const lineTotal = round2(toNumber(item.unitPrice) * item.quantity);
      await client.query(
        `INSERT INTO order_items ("orderId", "variantId", "productName", "productImage",
                                  size, "unitPrice", quantity, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, item.variantId, item.productName, item.productImage, item.size,
          toNumber(item.unitPrice), item.quantity, lineTotal]
      );
    }

    for (const item of items) {
      const updated = await client.query(
        'UPDATE product_variants SET stock = stock - $1 WHERE id = $2 AND stock >= $1',
        [item.quantity, item.variantId]
      );
      if (updated.rowCount !== 1) throw conflict('المخزون غير كافٍ، لم يتم إنشاء الطلب');
    }

    await client.query('DELETE FROM cart_items WHERE "userId" = $1', [req.user.id]);
    return id;
  });

  const order = await getOrderById(orderId);
  res.status(201).json({ order });
});

router.get('/', async (req, res) => {
  const rows = await listOrderRows(`o."userId" = $1 AND o.status <> 'DELIVERED'`, [req.user.id]);
  res.status(200).json({ orders: rows.map(formatOrderSummary) });
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('معرف الطلب غير صالح');

  const order = await getOrderById(id);
  if (!order) throw notFound('الطلب غير موجود');
  if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw forbidden('ليس لديك صلاحية لعرض هذا الطلب');
  }

  res.status(200).json({ order });
});

export default router;
