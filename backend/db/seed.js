import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

const unsplash = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

const categories = [
  { name: 'ملابس رجالية', slug: 'men', description: 'أزياء رجالية لكل المناسبات', image: unsplash('photo-1487222477894-8943e31ef7b2') },
  { name: 'ملابس نسائية', slug: 'women', description: 'تشكيلة واسعة من الأزياء النسائية', image: unsplash('photo-1483985988355-763728e1935b') },
  { name: 'إكسسوارات', slug: 'accessories', description: 'إكسسوارات تكمّل إطلالتك', image: unsplash('photo-1523275335684-37898b6baf30') },
  { name: 'مستلزمات المنزل', slug: 'home', description: 'كل ما تحتاجه لمنزلك', image: unsplash('photo-1555041469-a586c61ea9bc') },
];

const products = [
  {
    name: 'تيشيرت قطن كلاسيكي', slug: 'classic-cotton-tshirt', category: 'men',
    description: 'تيشيرت قطني مريح بتصميم بسيط يناسب الاستخدام اليومي.', price: 59.00,
    image: unsplash('photo-1521572163474-6864f9cf17ab'), featured: true,
    variants: [{ size: 'S', stock: 8 }, { size: 'M', stock: 12 }, { size: 'L', stock: 6 }, { size: 'XL', stock: 3 }],
  },
  {
    name: 'قميص رجالي رسمي', slug: 'men-formal-shirt', category: 'men',
    description: 'قميص رسمي بأكمام طويلة، مناسب للعمل والمناسبات.', price: 119.00,
    image: unsplash('photo-1598032895397-b9472444bf93'), featured: false,
    variants: [{ size: 'S', stock: 0 }, { size: 'M', stock: 7 }, { size: 'L', stock: 9 }, { size: 'XL', stock: 4 }],
  },
  {
    name: 'هودي رجالي Planck', slug: 'men-fleece-hoodie', category: 'men',
    description: 'هودي دافئ من القطن المخملي مع جيب أمامي.', price: 149.00,
    image: unsplash('photo-1556821840-3a63f95609a7'), featured: true,
    variants: [{ size: 'S', stock: 5 }, { size: 'M', stock: 10 }, { size: 'L', stock: 8 }, { size: 'XL', stock: 2 }],
  },
  {
    name: 'جاكيت رجالي خفيف', slug: 'men-light-jacket', category: 'men',
    description: 'جاكيت خفيف الوزن مقاوم للرياح، مثالي للخريف.', price: 219.00,
    image: unsplash('photo-1591047139829-d91aecb6caea'), featured: false,
    variants: [{ size: 'M', stock: 6 }, { size: 'L', stock: 4 }, { size: 'XL', stock: 0 }],
  },
  {
    name: 'فستان صيفي مزهر', slug: 'summer-floral-dress', category: 'women',
    description: 'فستان صيفي خفيف بنقشة زهور، مريح وأنيق.', price: 139.00,
    image: unsplash('photo-1496747611176-843222e1e57c'), featured: true,
    variants: [{ size: 'S', stock: 9 }, { size: 'M', stock: 11 }, { size: 'L', stock: 5 }],
  },
  {
    name: 'بلوزة نسائية بأكمام', slug: 'women-long-sleeve-blouse', category: 'women',
    description: 'بلوزة نسائية أنيقة بقماش ناعم تناسب كل المواسم.', price: 89.00,
    image: unsplash('photo-1483985988355-763728e1935b'), featured: false,
    variants: [{ size: 'S', stock: 4 }, { size: 'M', stock: 7 }, { size: 'L', stock: 10 }, { size: 'XL', stock: 3 }],
  },
  {
    name: 'جينز نسائي بقصة ضيقة', slug: 'women-slim-jeans', category: 'women',
    description: 'جينز نسائي بقصة ضيقة وقماش مطاطي مريح.', price: 129.00,
    image: unsplash('photo-1541099649105-f69ad21f3246'), featured: false,
    variants: [{ size: 'S', stock: 6 }, { size: 'M', stock: 8 }, { size: 'L', stock: 0 }, { size: 'XL', stock: 2 }],
  },
  {
    name: 'معطف نسائي شتوي', slug: 'women-winter-coat', category: 'women',
    description: 'معطف دافئ بتصميم عصري للأيام الباردة.', price: 289.00,
    image: unsplash('photo-1539109136881-3be0616acf4b'), featured: true,
    variants: [{ size: 'S', stock: 3 }, { size: 'M', stock: 5 }, { size: 'L', stock: 7 }],
  },
  {
    name: 'حقيبة جلدية نسائية', slug: 'leather-handbag', category: 'accessories',
    description: 'حقيبة جلدية عملية بتصميم أنيق ومساحة واسعة.', price: 199.00,
    image: unsplash('photo-1548036328-c9fa89d128fa'), featured: true,
    variants: [{ size: 'One Size', stock: 12 }],
  },
  {
    name: 'ساعة يد كلاسيكية', slug: 'classic-wristwatch', category: 'accessories',
    description: 'ساعة يد بتصميم كلاسيكي وحزام معدني.', price: 249.00,
    image: unsplash('photo-1523275335684-37898b6baf30'), featured: false,
    variants: [{ size: 'One Size', stock: 9 }],
  },
  {
    name: 'نظارات شمسية', slug: 'sunglasses', category: 'accessories',
    description: 'نظارات شمسية بإطار خفيف وحماية من الأشعة.', price: 79.00,
    image: unsplash('photo-1572635196237-14b3f281503f'), featured: false,
    variants: [{ size: 'One Size', stock: 15 }],
  },
  {
    name: 'قبعة صيفية', slug: 'summer-hat', category: 'accessories',
    description: 'قبعة صيفية بخامة خفيفة تحميك من الشمس.', price: 65.00,
    image: unsplash('photo-1521369909029-2afed882baee'), featured: false,
    variants: [{ size: 'One Size', stock: 0 }],
  },
  {
    name: 'وسادة مطرزة', slug: 'embroidered-pillow', category: 'home',
    description: 'وسادة زينة مطرزة بقماش قطني ناعم.', price: 49.00,
    image: unsplash('photo-1584100936595-c0654b55a2e2'), featured: false,
    variants: [{ size: 'One Size', stock: 20 }],
  },
  {
    name: 'مصباح طاولة', slug: 'table-lamp', category: 'home',
    description: 'مصباح طاولة بإضاءة دافئة وتصميم بسيط.', price: 109.00,
    image: unsplash('photo-1507473885765-e6ed057f782c'), featured: true,
    variants: [{ size: 'One Size', stock: 8 }],
  },
  {
    name: 'بطانية صوف', slug: 'wool-blanket', category: 'home',
    description: 'بطانية صوف دافئة وناعمة للأيام الباردة.', price: 169.00,
    image: unsplash('photo-1600210492486-724fe5c67fb0'), featured: false,
    variants: [{ size: 'S', stock: 0 }, { size: 'M', stock: 6 }, { size: 'L', stock: 4 }],
  },
  {
    name: 'طاولة خشبية صغيرة', slug: 'small-wooden-table', category: 'home',
    description: 'طاولة خشبية صغيرة عملية لغرفة المعيشة أو المكتب.', price: 329.00,
    image: unsplash('photo-1533090161767-e6ffed986c88'), featured: false,
    variants: [{ size: 'One Size', stock: 5 }],
  },
];

export async function seed() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const category of categories) {
      await client.query(
        `INSERT INTO categories (name, slug, description, image)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (slug) DO NOTHING`,
        [category.name, category.slug, category.description, category.image]
      );
    }

    for (const product of products) {
      const category = await client.query('SELECT id FROM categories WHERE slug = $1', [product.category]);
      const categoryId = category.rows[0].id;
      const images = JSON.stringify([product.image, unsplash(product.image.match(/photo-[^?]+/)[0], 1200)]);

      const inserted = await client.query(
        `INSERT INTO products ("categoryId", name, slug, description, price, image, images, featured)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
         ON CONFLICT (slug) DO NOTHING
         RETURNING id`,
        [categoryId, product.name, product.slug, product.description, product.price, product.image, images, product.featured]
      );

      const productId = inserted.rows[0]?.id ?? (
        await client.query('SELECT id FROM products WHERE slug = $1', [product.slug])
      ).rows[0].id;

      for (const variant of product.variants) {
        await client.query(
          `INSERT INTO product_variants ("productId", size, stock, sku)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT ("productId", size) DO NOTHING`,
          [productId, variant.size, variant.stock, `${product.slug}-${variant.size}`.toUpperCase()]
        );
      }
    }

    const adminPassword = await bcrypt.hash('Admin12345', 10);
    await client.query(
      `INSERT INTO "User" (name, email, password, role, phone, address, city)
       VALUES ($1, $2, $3, 'ADMIN', $4, $5, $6)
       ON CONFLICT (email) DO UPDATE
         SET password = EXCLUDED.password, role = 'ADMIN'`,
      ['مدير المتجر', 'admin@brooz.store', adminPassword, '0500000000', 'شارع المتجر الرئيسي', 'الخليل']
    );

    await client.query(
      `INSERT INTO promo_codes (code, "discountPercent", active, "expiresAt")
       VALUES ('BROOZ10', 10, true, NULL)
       ON CONFLICT (code) DO UPDATE SET "discountPercent" = 10, active = true`
    );

    await client.query('COMMIT');
    console.log('✅ Seed complete: 4 categories, 16 products, admin user, promo code BROOZ10');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed().catch(() => process.exitCode = 1);
}
