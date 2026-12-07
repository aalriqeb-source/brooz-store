import express from 'express';
import cors from 'cors';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import cartRoutes from './routes/cart.js';
import categoriesRoutes from './routes/categories.js';
import ordersRoutes from './routes/orders.js';
import productsRoutes from './routes/products.js';
import promoRoutes from './routes/promo.js';
import wishlistRoutes from './routes/wishlist.js';

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (_req, res) => {
  res.json({
    status: 'success',
    message: '✅ Brooz Store API is running!',
    database: 'Connected (PostgreSQL)',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/promo', promoRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'الصفحة المطلوبة غير موجودة' });
});

// Centralized Arabic error responses.
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);

  let status = error.status || 500;
  let message = error.message || 'حدث خطأ في السيرفر، يرجى المحاولة لاحقاً';

  if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'البيانات المرسلة غير صالحة';
  } else if (error.code === '23505') {
    status = 409;
    message = 'هذه البيانات موجودة بالفعل';
  } else if (error.code === '23503') {
    status = 400;
    message = 'البيانات المرجعية غير موجودة';
  } else if (status === 500) {
    console.error('Unhandled API error:', error);
    message = 'حدث خطأ في السيرفر، يرجى المحاولة لاحقاً';
  }

  res.status(status).json({ message });
});

export default app;
