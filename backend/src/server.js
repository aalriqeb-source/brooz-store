import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 5000;
// 1. جلب جميع الأقسام (Story 3)
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// 2. جلب المنتجات مع البحث والفلترة بالقسم والمقاس والسعر (Story 3 & Story 4)
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, size, maxPrice } = req.query;
    const where = {};

    if (category) {
      where.category = { slug: category };
    }
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }
    if (size) {
      where.sizes = { has: size };
    }
    if (maxPrice) {
      where.price = { lte: parseFloat(maxPrice) };
    }

    const products = await prisma.product.findMany({
      where,
      include: { category: true },
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// 3. جلب تفاصيل منتج واحد وحالة المخزون (Story 5)
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { category: true },
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product details' });
  }
});
app.listen(PORT, () => {
  console.log(`✅ Brooz Backend Server is running on port ${PORT}`);
});
