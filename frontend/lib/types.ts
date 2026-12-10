/** Shared types mirroring docs/api-contract.md exactly. */

export type UserRole = "ADMIN" | "CUSTOMER";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  createdAt?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  productCount?: number;
  createdAt?: string;
}

export interface ProductVariant {
  id: number;
  size: string;
  stock: number;
  sku?: string | null;
}

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number | string;
  image: string | null;
  images: string[];
  category: ProductCategory | null;
  featured: boolean;
  ratingAvg: number | string;
  reviewsCount: number;
  variants: ProductVariant[];
  totalStock: number;
  createdAt?: string;
  related?: Product[];
}

export interface ProductQuery {
  search?: string;
  category?: string;
  size?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  sort?: "newest" | "price_asc" | "price_desc" | "rating";
  page?: number;
  limit?: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  categoryId: number;
  image: string;
  images?: string[];
  featured?: boolean;
  variants: { size: string; stock: number }[];
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  user: { name: string };
}

export interface CartApiItem {
  id: number;
  variantId: number;
  quantity: number;
  product: { id: number; name: string; slug: string; price: number | string; image: string | null };
  variant: { size: string; stock: number };
  subtotal: number | string;
}

export interface Cart {
  items: CartApiItem[];
  total: number | string;
  count: number;
}

/** Guest cart line persisted in localStorage as `brooz_cart`. */
export interface GuestCartItem {
  variantId: number;
  quantity: number;
  name: string;
  price: number;
  image: string | null;
  size: string;
  stock: number;
  productId: number;
}

/** Normalised line used by the UI for both guest and API carts. */
export interface CartLine extends GuestCartItem {
  key: string;
  subtotal: number;
}

export type OrderStatus = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface OrderItem {
  id: number;
  orderId?: number;
  variantId: number;
  productName: string;
  productImage: string | null;
  size: string;
  unitPrice: number | string;
  quantity: number;
  subtotal: number | string;
}

export interface OrderSummaryItem {
  id: number;
  status: OrderStatus;
  total: number | string;
  createdAt: string;
  itemsCount: number;
  user?: { name: string; email?: string };
}

export interface Order {
  id: number;
  status: OrderStatus;
  subtotal: number | string;
  discount: number | string;
  total: number | string;
  shippingAddress: string;
  city: string;
  phone: string;
  notes?: string | null;
  promoCode?: string | null;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
  user?: { id?: number; name: string; email?: string };
}

export interface OrderInput {
  shippingAddress: string;
  city: string;
  phone: string;
  notes?: string;
  promoCode?: string;
}

export interface AdminSummary {
  ordersCount: number;
  totalSales: number | string;
  lowStockCount: number;
  productsCount: number;
  recentOrders: OrderSummaryItem[];
}

export interface PromoResult {
  valid: boolean;
  discount: number;
  total: number;
  message: string;
}
