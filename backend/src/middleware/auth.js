import jwt from 'jsonwebtoken';
import { pool } from '../lib/db.js';
import { ApiError } from '../lib/errors.js';

const JWT_SECRET = process.env.JWT_SECRET || 'brooz_super_secret_key_2026';

export function signToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token, ...rest] = header.split(' ');
    if (scheme !== 'Bearer' || !token || rest.length) {
      throw new ApiError(401, 'يرجى تسجيل الدخول أولاً');
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch {
      throw new ApiError(401, 'جلسة غير صالحة أو منتهية، يرجى تسجيل الدخول مجدداً');
    }

    const { rows } = await pool.query(
      'SELECT id, name, email, role, phone, address, city, "createdAt" FROM "User" WHERE id = $1',
      [payload.userId]
    );
    if (!rows.length) {
      throw new ApiError(401, 'المستخدم غير موجود، يرجى تسجيل الدخول مجدداً');
    }

    req.user = rows[0];
    next();
  } catch (error) {
    next(error);
  }
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'ADMIN') {
    return next(new ApiError(403, 'ليس لديك صلاحية لتنفيذ هذا الإجراء'));
  }
  next();
}
