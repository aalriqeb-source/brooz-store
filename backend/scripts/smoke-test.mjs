// Quick API smoke test. Assumes `npm.cmd start` is already running.
const BASE_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;
let failures = 0;

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

function expectStatus(result, expected, label) {
  if (result.status !== expected) {
    throw new Error(`${label}: expected HTTP ${expected}, got ${result.status} — ${JSON.stringify(result.data)}`);
  }
}

async function check(name, run) {
  try {
    const detail = await run();
    console.log(`[PASS] ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (error) {
    failures += 1;
    console.log(`[FAIL] ${name} — ${error.message}`);
  }
}

const email = `smoke-${Date.now()}@example.com`;
const password = 'SmokeTest123';
let token;
let variantId;

console.log(`Smoke testing ${BASE_URL}`);

await check('Root health', async () => {
  const result = await request('/');
  expectStatus(result, 200, 'Root health');
  if (result.data.status !== 'success') throw new Error(`Unexpected body: ${JSON.stringify(result.data)}`);
  return result.data.message;
});

await check('Register', async () => {
  const result = await request('/api/auth/register', {
    method: 'POST',
    body: { name: 'مستخدم تجريبي', email, password },
  });
  expectStatus(result, 201, 'Register');
  token = result.data.token;
  if (!token || result.data.user?.email !== email) throw new Error(`Unexpected body: ${JSON.stringify(result.data)}`);
  return `user #${result.data.user?.id}`;
});

await check('Login', async () => {
  const result = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  expectStatus(result, 200, 'Login');
  token = result.data.token;
  if (!token) throw new Error(`No token in response: ${JSON.stringify(result.data)}`);
  return result.data.message;
});

await check('Categories', async () => {
  const result = await request('/api/categories');
  expectStatus(result, 200, 'Categories');
  if (!Array.isArray(result.data.categories) || result.data.categories.length < 4) {
    throw new Error(`Expected at least 4 categories: ${JSON.stringify(result.data)}`);
  }
  return `${result.data.categories.length} categories`;
});

await check('Products', async () => {
  const result = await request('/api/products?limit=20');
  expectStatus(result, 200, 'Products');
  const products = result.data.products || [];
  const product = products.find((item) => item.variants?.some((variant) => variant.stock > 0));
  if (!product || typeof product.price !== 'number') {
    throw new Error(`No in-stock product with numeric price: ${JSON.stringify(result.data).slice(0, 300)}`);
  }
  variantId = product.variants.find((variant) => variant.stock > 0).id;
  return `${products.length} products, using variant #${variantId}`;
});

await check('Add to cart', async () => {
  const result = await request('/api/cart', {
    method: 'POST',
    token,
    body: { variantId, quantity: 1 },
  });
  expectStatus(result, 200, 'Add to cart');
  if (!result.data.cart?.items?.length) throw new Error(`Cart is empty: ${JSON.stringify(result.data)}`);
  return `${result.data.cart.count} item(s), total ₪${result.data.cart.total}`;
});

await check('Create order', async () => {
  const result = await request('/api/orders', {
    method: 'POST',
    token,
    body: {
      shippingAddress: 'شارع التجربة 1',
      city: 'الخليل',
      phone: '0500000001',
      notes: 'طلب اختبار',
    },
  });
  expectStatus(result, 201, 'Create order');
  const order = result.data.order;
  if (!order || order.status !== 'PENDING' || typeof order.total !== 'number' || !order.items?.length) {
    throw new Error(`Unexpected order: ${JSON.stringify(result.data)}`);
  }
  return `order #${order.id}, total ₪${order.total}`;
});

if (failures) {
  console.log(`\n❌ Smoke test failed: ${failures} check(s) failed.`);
  process.exit(1);
}
console.log('\n✅ Smoke test passed: all 7 checks succeeded.');
