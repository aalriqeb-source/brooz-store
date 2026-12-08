const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// بيانات تجريبية تعمل تلقائياً في حال عدم توفر قاعدة بيانات محلية
const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Classic Cotton T-Shirt',
    description: 'Comfortable 100% organic cotton t-shirt for everyday wear.',
    price: 25,
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: { S: 5, M: 0, L: 3, XL: 2 }, // مقاس M مخزونه 0 لاختبار Out of Stock
    category: 'mens',
  },
  {
    id: 2,
    name: 'Summer Floral Dress',
    description: 'Lightweight and elegant floral dress perfect for warm weather.',
    price: 55,
    imageUrl: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: { S: 2, M: 4, L: 0, XL: 1 }, // مقاس L مخزونه 0 لاختبار Out of Stock
    category: 'womens',
  },
  {
    id: 3,
    name: 'Minimalist Leather Watch',
    description: 'Classic analog watch with genuine brown leather strap.',
    price: 85,
    imageUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: { S: 10, M: 10, L: 10, XL: 0 },
    category: 'accessories',
  },
  {
    id: 4,
    name: 'Ceramic Coffee Mug Set',
    description: 'Handcrafted matte ceramic mugs for your morning coffee.',
    price: 30,
    imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: { S: 0, M: 6, L: 4, XL: 2 },
    category: 'home-goods',
  },
];

// 1. جلب الأقسام الأربعة
export async function fetchCategories() {
  try {
    const res = await fetch(`${BASE_URL}/categories`);
    if (res.ok) return res.json();
  } catch (_) {}
  return ['mens', 'womens', 'accessories', 'home-goods'];
}

// 2. جلب المنتجات مع البحث والفلترة
export async function fetchProducts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.append('category', filters.category);
  if (filters.search) params.append('search', filters.search);
  if (filters.size) params.append('size', filters.size);
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

  const queryString = params.toString();
  const url = `${BASE_URL}/products${queryString ? `?${queryString}` : ''}`;

  try {
    const res = await fetch(url);
    if (res.ok) return res.json();
  } catch (_) {}

  return MOCK_PRODUCTS.filter((p) => {
    if (filters.category && p.category !== filters.category) return false;
    if (filters.search && !p.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.size && !p.sizes.includes(filters.size)) return false;
    if (filters.maxPrice && p.price > Number(filters.maxPrice)) return false;
    return true;
  });
}

// 3. جلب تفاصيل منتج واحد بالـ id
export async function fetchProductById(id) {
  try {
    const res = await fetch(`${BASE_URL}/products/${id}`);
    if (res.ok) return res.json();
  } catch (_) {}

  const found = MOCK_PRODUCTS.find((p) => String(p.id) === String(id));
  if (!found) throw new Error('المنتج غير موجود');
  return found;
}