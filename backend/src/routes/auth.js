import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../lib/db.js';
import { badRequest, conflict, unauthorized } from '../lib/errors.js';
import { iso } from '../lib/format.js';
import { authenticate, publicUser, signToken } from '../middleware/auth.js';

const router = Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name || !email || !password) {
    throw badRequest('يرجى تعبئة جميع الحقول المطلوبة');
  }
  if (name.length < 2) {
    throw badRequest('الاسم يجب أن يكون حرفين على الأقل');
  }
  if (!EMAIL_PATTERN.test(email)) {
    throw badRequest('البريد الإلكتروني غير صالح');
  }
  if (password.length < 8) {
    throw badRequest('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    `INSERT INTO "User" (name, email, password, role)
     VALUES ($1, $2, $3, 'CUSTOMER')
     ON CONFLICT (email) DO NOTHING
     RETURNING id, name, email, role`,
    [name, email, hashedPassword]
  );

  if (!rows.length) {
    throw conflict('البريد الإلكتروني مستخدم بالفعل');
  }

  res.status(201).json({
    message: 'تم إنشاء الحساب بنجاح',
    user: rows[0],
    token: signToken(rows[0]),
  });
});

router.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    throw badRequest('يرجى إدخال البريد الإلكتروني وكلمة المرور');
  }

  const { rows } = await pool.query('SELECT * FROM "User" WHERE email = $1', [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw unauthorized('البريد الإلكتروني أو كلمة المرور غير صحيحة');
  }

  res.status(200).json({
    message: 'تم تسجيل الدخول بنجاح',
    user: publicUser(user),
    token: signToken(user),
  });
});

router.get('/me', authenticate, (req, res) => {
  res.status(200).json({
    user: {
      ...publicUser(req.user),
      phone: req.user.phone,
      address: req.user.address,
      city: req.user.city,
      createdAt: iso(req.user.createdAt),
    },
  });
});

router.post('/logout', (_req, res) => {
  res.status(200).json({ message: 'تم تسجيل الخروج بنجاح' });
});

export default router;
