import { Router } from 'express';
import { pool } from '../lib/db.js';
import { badRequest } from '../lib/errors.js';
import { round2 } from '../lib/format.js';

const router = Router();

router.post('/validate', async (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const subtotal = Number(req.body?.subtotal);

  if (!code) throw badRequest('يرجى إدخال كود الخصم');
  if (!Number.isFinite(subtotal) || subtotal < 0) throw badRequest('المبلغ غير صالح');

  const { rows } = await pool.query(
    `SELECT "discountPercent" FROM promo_codes
     WHERE code = $1 AND active = true
       AND ("expiresAt" IS NULL OR "expiresAt" > now())`,
    [code]
  );

  if (!rows.length) {
    return res.status(200).json({
      valid: false,
      discount: 0,
      total: round2(subtotal),
      message: 'كود الخصم غير صالح أو منتهي',
    });
  }

  const percent = rows[0].discountPercent;
  const discount = round2(subtotal * percent / 100);
  res.status(200).json({
    valid: true,
    discount,
    total: round2(subtotal - discount),
    message: `تم تطبيق خصم ${percent}% بنجاح`,
  });
});

export default router;
