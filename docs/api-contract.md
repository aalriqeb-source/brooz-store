# Brooz Store — API & Implementation Contract

المصدر المعتمد للتنفيذ في هذه الجلسة. أي كل من `backend/` و `frontend/` يلتزم بهذا العقد حرفيًا.

## 1. القرارات التقنية

- **Backend:** Express 5 + Node 26 + PostgreSQL 19 (قاعدة `brooz_db`) عبر مكتبة `pg` (SQL مباشر، كما في `server.js` الحالي). Prisma يبقى في المشروع للتوثيق فقط، لا يُستخدم في وقت التشغيل.
- **Frontend:** Next.js 16 (App Router, TypeScript) + Tailwind CSS v4، في مجلد `frontend/` مستقل.
- **اللغة:** واجهة عربية RTL بخط Cairo. أسماء الحقول والـ API بالإنجليزية.
- **المصادقة:** JWT يُخزَّن في `localStorage` باسم `brooz_token`، ويُرسل كـ `Authorization: Bearer <token>`.
- **السلة:** ضيف = `localStorage` باسم `brooz_cart`. بعد تسجيل الدخول تُزامَن مع قاعدة البيانات عبر `POST /api/cart/sync`، وتصبح سلة المستخدم هي المصدر الأساسي.
- **العملة:** شيكل/دولار رمزيّاً — نستخدم `₪` في الواجهة و `numeric(10,2)` في القاعدة.

## 2. مخطط قاعدة البيانات (PostgreSQL)

الجداول المطلوبة (كلها في `public`):

- `"User"` (موجود بالفعل): `id serial PK`, `name text`, `email text unique`, `password text`, `role text default 'CUSTOMER'`, `createdAt timestamptz default now()`. يُضاف إليه: `phone text`, `address text`, `city text`.
- `categories`: `id serial PK`, `name text`, `slug text unique`, `description text`, `image text`, `createdAt timestamptz`.
- `products`: `id serial PK`, `categoryId int FK categories`, `name text`, `slug text unique`, `description text`, `price numeric(10,2)`, `image text`, `images jsonb default '[]'`, `featured boolean default false`, `ratingAvg numeric(2,1) default 0`, `reviewsCount int default 0`, `createdAt timestamptz`.
- `product_variants`: `id serial PK`, `productId int FK products ON DELETE CASCADE`, `size text`, `stock int default 0`, `sku text`, `UNIQUE(productId, size)`.
- `cart_items`: `id serial PK`, `userId int FK "User" ON DELETE CASCADE`, `variantId int FK product_variants ON DELETE CASCADE`, `quantity int check (quantity > 0)`, `createdAt timestamptz`, `updatedAt timestamptz`, `UNIQUE(userId, variantId)`.
- `orders`: `id serial PK`, `userId int FK "User"`, `status text default 'PENDING'`, `subtotal numeric(10,2)`, `discount numeric(10,2) default 0`, `total numeric(10,2)`, `shippingAddress text`, `city text`, `phone text`, `notes text`, `promoCode text`, `createdAt timestamptz`, `updatedAt timestamptz`.
- `order_items`: `id serial PK`, `orderId int FK orders ON DELETE CASCADE`, `variantId int`, `productName text`, `productImage text`, `size text`, `unitPrice numeric(10,2)`, `quantity int`, `subtotal numeric(10,2)`.
- `reviews`: `id serial PK`, `userId int FK "User"`, `productId int FK products ON DELETE CASCADE`, `rating int check (rating between 1 and 5)`, `comment text`, `createdAt timestamptz`, `UNIQUE(userId, productId)`.
- `wishlists`: `id serial PK`, `userId int FK "User" ON DELETE CASCADE`, `productId int FK products ON DELETE CASCADE`, `createdAt timestamptz`, `UNIQUE(userId, productId)`.
- `promo_codes`: `id serial PK`, `code text unique`, `discountPercent int`, `active boolean default true`, `expiresAt timestamptz`.

حالات الطلب المسموحة: `PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`.

**مهم:** إنشاء الطلب يجب أن يكون داخل `BEGIN / COMMIT / ROLLBACK` مع `SELECT ... FOR UPDATE` على الـ variants، للتحقق من المخزون وخصمه ذريًا، ثم حذف سلة المستخدم.

## 3. صيغة الاستجابة

- النجاح: JSON مباشر بالشكل الموضح أدناه.
- الخطأ: `{ "message": "رسالة عربية واضحة" }` مع status مناسب: `400` تحقق، `401` غير مسجّل، `403` غير مصرّح (ليس أدمن/ليس مالك الطلب)، `404` غير موجود، `409` تعارض (بريد مستخدم/مخزون غير كافٍ)، `500` خطأ خادم.
- كل تواريخ JSON تُرجع بصيغة ISO.

## 4. نقاط الـ API

### Auth
| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/api/auth/register` | no | `{name,email,password}` | `201 {message,user:{id,name,email,role},token}` |
| POST | `/api/auth/login` | no | `{email,password}` | `200 {message,user,token}` |
| GET | `/api/auth/me` | yes | — | `200 {user}` |
| POST | `/api/auth/logout` | no | — | `200 {message}` |

التحقق: الاسم ≥ 2، إيميل صالح، كلمة مرور ≥ 8. كلمة المرور تُخزَّن بـ bcrypt (level 10). رسائل الخطأ عربية: `"Email already registered"` تُترجم إلى `"البريد الإلكتروني مستخدم بالفعل"`.

### Categories
| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/api/categories` | no | — | `200 {categories:[{id,name,slug,description,image,productCount}]}` |
| POST | `/api/categories` | admin | `{name,slug,description,image}` | `201 {category}` |
| PUT | `/api/categories/:id` | admin | نفس الحقول | `200 {category}` |
| DELETE | `/api/categories/:id` | admin | — | `200 {message}` (مرفوض إذا كانت تستخدمها منتجات) |

### Products
| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/api/products` | no | query: `search,category,size,minPrice,maxPrice,sort(newest,price_asc,price_desc,rating),page,limit` | `200 {products:[{id,name,slug,description,price,image,images,category:{id,name,slug},featured,ratingAvg,reviewsCount,variants:[{id,size,stock}],totalStock,createdAt}],pagination:{page,limit,total,pages}}` |
| GET | `/api/products/:id` | no | — | `200 {product}` (نفس الشكل + `related`) |
| POST | `/api/products` | admin | `{name,description,price,categoryId,image,images,featured,variants:[{size,stock}]}` | `201 {product}` |
| PUT | `/api/products/:id` | admin | نفس الحقول | `200 {product}` |
| DELETE | `/api/products/:id` | admin | — | `200 {message}` |
| GET | `/api/products/:id/reviews` | no | — | `200 {reviews:[{id,rating,comment,createdAt,user:{name}}]}` |
| POST | `/api/products/:id/reviews` | yes | `{rating,comment}` | `201 {review}` (يحدّث `ratingAvg` و `reviewsCount`) |

`slug` يُولَّد تلقائيًا من الاسم إن لم يُرسل. الفلترة بالـ size تعني: المنتج الذي يملك variant بتلك المقاس وبمخزون > 0.

### Cart (يحتاج JWT)
| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/cart` | — | `200 {items:[{id,variantId,quantity,product:{id,name,slug,price,image},variant:{size,stock},subtotal}],total,count}` |
| POST | `/api/cart` | `{variantId,quantity}` | `200 {cart}` — يمنع التجاوز: `MIN(quantity, stock)`، و`409` إن كان المخزون 0 |
| PUT | `/api/cart/:variantId` | `{quantity}` | `200 {cart}` — `quantity <= 0` يحذف العنصر |
| DELETE | `/api/cart/:variantId` | — | `200 {cart}` |
| POST | `/api/cart/sync` | `{items:[{variantId,quantity}]}` | `200 {cart}` — يستبدل السلة الحالية بالمرسَلة بعد التحقق من المخزون |

### Orders
| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/api/orders` | yes | `{shippingAddress,city,phone,notes,promoCode}` | `201 {order}` — يتطلب سلة غير فارغة، ينشئ الطلب ويخصم المخزون ويفرغ السلة |
| GET | `/api/orders` | yes | — | `200 {orders:[{id,status,total,createdAt,itemsCount}]}` |
| GET | `/api/orders/:id` | owner/admin | — | `200 {order}` مع `items` |
| GET | `/api/admin/orders` | admin | — | `200 {orders}` كل الطلبات مع اسم المستخدم |
| PATCH | `/api/admin/orders/:id` | admin | `{status}` | `200 {order}` |
| GET | `/api/admin/summary` | admin | — | `200 {ordersCount,totalSales,lowStockCount,productsCount,recentOrders}` |

### Wishlist & Promo
| Method | Path | Auth | Response |
|---|---|---|---|
| GET | `/api/wishlist` | yes | `200 {products:[...]}` (شكل ProductCard) |
| POST | `/api/wishlist/:productId` | yes | `200 {message,productIds:[...]}` |
| DELETE | `/api/wishlist/:productId` | yes | `200 {message,productIds:[...]}` |
| POST | `/api/promo/validate` | no | body `{code,subtotal}` → `200 {valid,discount,total,message}` |

## 5. مسارات الواجهة (Next.js App Router)

`/` · `/products` · `/products/[id]` · `/cart` · `/checkout` · `/login` · `/register` · `/orders` · `/orders/[id]` · `/wishlist` · `/admin` · `/admin/products/new` · `/admin/products/[id]/edit` · `/admin/orders`

- الهيدر: شعار Brooz، روابط الأقسام، بحث سريع، عدّاد السلة، قائمة المستخدم/تسجيل الدخول.
- الفوتر: روابط + معلومات تواصل + حقوق.
- `/products`: شريط فلاتر (قسم، مقاس، سعر، ترتيب) + شبكة بطاقات + حالة "لا توجد منتجات".
- `/products/[id]` صور + وصف + مقاسات مع "نفد المخزون" + إضافة للسلة + تقييمات + منتجات ذات صلة.
- `/cart`: تعديل كمية/حذف/المجموع، وزر إتمام الطلب يوجّه لتسجيل الدخول إذا لزم.
- `/checkout`: عنوان ومدينة وجوال + ملخص + كود خصم + تأكيد الطلب.
- `/admin`: حماية عبر role === ADMIN، إدارة المنتجات والمخزون وحالات الطلبات وملخص المبيعات.

## 6. بيانات البذرة (Seed)

- 4 أقسام: `men`, `women`, `accessories`, `home` بأسماء عربية (ملابس رجالية، ملابس نسائية، إكسسوارات، مستلزمات المنزل).
- 16 منتجًا (4 لكل قسم) بصور Unsplash حقيقية وأسعار ومقاسات ومخزون (بعضها بـ stock = 0 ل اختبار "نفد المخزون").
- مستخدم أدمن: `admin@brooz.store` / `Admin12345` (bcrypt).
- كود خصم تجريبي: `BROOZ10` بخصم 10%.

## 7. معايير القبول المرتبطة بالـ Backlog

تُغطّى القصص 1–8 (Must-Have) بالكامل، والقصص 9، 10، 11، 12، 13، 14، 15 حيث أمكن. الدفع الإلكتروني خارج النطاق (Icebox).
