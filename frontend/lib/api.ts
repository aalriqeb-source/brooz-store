import type {
  AdminSummary,
  AuthResponse,
  Cart,
  Category,
  Order,
  OrderInput,
  OrderStatus,
  OrderSummaryItem,
  Product,
  ProductInput,
  ProductQuery,
  ProductsResponse,
  PromoResult,
  Review,
  User,
} from "@/lib/types";

export const TOKEN_KEY = "brooz_token";
export const CART_KEY = "brooz_cart";
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = false } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("تعذّر الاتصال بالخادم. تأكد من تشغيل التطبيق الخلفي.", 0);
  }

  let data: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message =
      (data as { message?: string } | null)?.message ||
      (response.status === 401
        ? "يرجى تسجيل الدخول للمتابعة"
        : response.status === 403
          ? "ليس لديك صلاحية للقيام بهذا الإجراء"
          : "حدث خطأ، يرجى المحاولة مرة أخرى");
    throw new ApiError(message, response.status);
  }

  return data as T;
}

function queryString(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if ((typeof value === "string" || typeof value === "number") && value !== "") search.set(key, String(value));
  });
  const result = search.toString();
  return result ? `?${result}` : "";
}

export const api = {
  auth: {
    register: (input: { name: string; email: string; password: string }) =>
      request<AuthResponse>("/api/auth/register", { method: "POST", body: input }),
    login: (input: { email: string; password: string }) =>
      request<AuthResponse>("/api/auth/login", { method: "POST", body: input }),
    me: () => request<{ user: User }>("/api/auth/me", { auth: true }),
    logout: () => request<{ message: string }>("/api/auth/logout", { method: "POST" }),
  },
  categories: {
    list: () => request<{ categories: Category[] }>("/api/categories"),
    create: (input: Pick<Category, "name" | "slug" | "description" | "image">) =>
      request<{ category: Category }>("/api/categories", { method: "POST", body: input, auth: true }),
    update: (id: number, input: Pick<Category, "name" | "slug" | "description" | "image">) =>
      request<{ category: Category }>(`/api/categories/${id}`, { method: "PUT", body: input, auth: true }),
    remove: (id: number) =>
      request<{ message: string }>(`/api/categories/${id}`, { method: "DELETE", auth: true }),
  },
  products: {
    list: (query: ProductQuery = {}) =>
      request<ProductsResponse>(`/api/products${queryString({ ...query })}`),
    get: (id: number | string) => request<{ product: Product }>(`/api/products/${id}`),
    create: (input: ProductInput) =>
      request<{ product: Product }>("/api/products", { method: "POST", body: input, auth: true }),
    update: (id: number | string, input: ProductInput) =>
      request<{ product: Product }>(`/api/products/${id}`, { method: "PUT", body: input, auth: true }),
    remove: (id: number | string) =>
      request<{ message: string }>(`/api/products/${id}`, { method: "DELETE", auth: true }),
    reviews: (id: number | string) => request<{ reviews: Review[] }>(`/api/products/${id}/reviews`),
    addReview: (id: number | string, input: { rating: number; comment: string }) =>
      request<{ review: Review }>(`/api/products/${id}/reviews`, { method: "POST", body: input, auth: true }),
  },
  cart: {
    get: () => request<Cart>("/api/cart", { auth: true }),
    add: (variantId: number, quantity: number) =>
      request<{ cart: Cart }>("/api/cart", { method: "POST", body: { variantId, quantity }, auth: true }),
    update: (variantId: number, quantity: number) =>
      request<{ cart: Cart }>(`/api/cart/${variantId}`, { method: "PUT", body: { quantity }, auth: true }),
    remove: (variantId: number) =>
      request<{ cart: Cart }>(`/api/cart/${variantId}`, { method: "DELETE", auth: true }),
    sync: (items: { variantId: number; quantity: number }[]) =>
      request<{ cart: Cart }>("/api/cart/sync", { method: "POST", body: { items }, auth: true }),
  },
  orders: {
    create: (input: OrderInput) => request<{ order: Order }>("/api/orders", { method: "POST", body: input, auth: true }),
    list: () => request<{ orders: OrderSummaryItem[] }>("/api/orders", { auth: true }),
    get: (id: number | string) => request<{ order: Order }>(`/api/orders/${id}`, { auth: true }),
  },
  admin: {
    orders: () => request<{ orders: OrderSummaryItem[] }>("/api/admin/orders", { auth: true }),
    updateOrderStatus: (id: number | string, status: OrderStatus) =>
      request<{ order: Order }>(`/api/admin/orders/${id}`, { method: "PATCH", body: { status }, auth: true }),
    summary: () => request<AdminSummary>("/api/admin/summary", { auth: true }),
  },
  wishlist: {
    list: () => request<{ products: Product[] }>("/api/wishlist", { auth: true }),
    add: (productId: number) =>
      request<{ message: string; productIds: number[] }>(`/api/wishlist/${productId}`, { method: "POST", auth: true }),
    remove: (productId: number) =>
      request<{ message: string; productIds: number[] }>(`/api/wishlist/${productId}`, { method: "DELETE", auth: true }),
  },
  promo: {
    validate: (code: string, subtotal: number) =>
      request<PromoResult>("/api/promo/validate", { method: "POST", body: { code, subtotal } }),
  },
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى";
}
