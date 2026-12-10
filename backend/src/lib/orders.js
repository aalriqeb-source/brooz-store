import { pool } from './db.js';
import { iso, toNumber } from './format.js';

const ORDER_SELECT = `
  SELECT o.*, u.name AS "userName", u.email AS "userEmail",
         (SELECT COUNT(*)::int FROM order_items oi WHERE oi."orderId" = o.id) AS "itemsCount"
  FROM orders o JOIN "User" u ON u.id = o."userId"
`;

export function formatOrderItem(item) {
  return {
    id: item.id,
    variantId: item.variantId,
    productName: item.productName,
    productImage: item.productImage,
    size: item.size,
    unitPrice: toNumber(item.unitPrice),
    quantity: item.quantity,
    subtotal: toNumber(item.subtotal),
  };
}

/** Full order with its items — used by /api/orders/:id and admin endpoints. */
export function formatOrder(row, items = []) {
  return {
    id: row.id,
    userId: row.userId,
    userName: row.userName,
    status: row.status,
    subtotal: toNumber(row.subtotal),
    discount: toNumber(row.discount),
    total: toNumber(row.total),
    shippingAddress: row.shippingAddress,
    city: row.city,
    phone: row.phone,
    notes: row.notes,
    promoCode: row.promoCode,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
    itemsCount: Number(row.itemsCount) || items.length,
    items: items.map(formatOrderItem),
  };
}

/** Compact shape required by GET /api/orders. */
export function formatOrderSummary(row) {
  return {
    id: row.id,
    status: row.status,
    total: toNumber(row.total),
    createdAt: iso(row.createdAt),
    itemsCount: Number(row.itemsCount) || 0,
  };
}

export async function listOrderRows(where = '', params = [], executor = pool, limit = null) {
  const queryParams = limit === null ? params : [...params, limit];
  const { rows } = await executor.query(
    `${ORDER_SELECT} ${where ? `WHERE ${where}` : ''} ORDER BY o.id DESC
     ${limit === null ? '' : `LIMIT $${queryParams.length}`}`,
    queryParams
  );
  return rows;
}

export async function getOrderById(id, executor = pool) {
  const { rows } = await executor.query(`${ORDER_SELECT} WHERE o.id = $1`, [id]);
  if (!rows.length) return null;
  const items = await executor.query(
    'SELECT * FROM order_items WHERE "orderId" = $1 ORDER BY id',
    [id]
  );
  return formatOrder(rows[0], items.rows);
}
