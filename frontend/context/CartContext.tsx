"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CART_KEY } from "@/lib/api";
import type { Cart, CartApiItem, CartLine, GuestCartItem } from "@/lib/types";

export type AddCartInput = {
  variantId: number;
  quantity: number;
  name: string;
  price: number;
  image: string | null;
  size: string;
  stock: number;
  productId: number;
};

interface CartContextValue {
  items: CartLine[];
  count: number;
  total: number;
  loading: boolean;
  add: (input: AddCartInput) => Promise<void>;
  update: (variantId: number, quantity: number) => Promise<void>;
  remove: (variantId: number) => Promise<void>;
  clear: () => Promise<void>;
  sync: () => Promise<void>;
  reload: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function readGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestCartItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as GuestCartItem).variantId === "number" &&
        typeof (item as GuestCartItem).quantity === "number",
    );
  } catch {
    return [];
  }
}

function writeGuestCart(items: GuestCartItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function toLine(item: GuestCartItem): CartLine {
  const price = Number(item.price) || 0;
  const quantity = Math.max(1, Number(item.quantity) || 1);
  return {
    ...item,
    price,
    quantity,
    key: `v-${item.variantId}`,
    subtotal: price * quantity,
  };
}

function fromApiLine(item: CartApiItem): CartLine {
  const price = Number(item.product.price) || 0;
  const quantity = Number(item.quantity) || 0;
  return {
    variantId: item.variantId,
    productId: item.product.id,
    quantity,
    name: item.product.name,
    price,
    image: item.product.image,
    size: item.variant.size,
    stock: item.variant.stock,
    key: `v-${item.variantId}`,
    subtotal: Number(item.subtotal) || price * quantity,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const [items, setItems] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);
  const loadedFor = useRef<string | null>(null);

  const loadGuest = useCallback(() => {
    setItems(readGuestCart().map(toLine));
  }, []);

  const loadApiCart = useCallback(async () => {
    const cart = await api.cart.get();
    setItems(cart.items.map(fromApiLine));
  }, []);

  // Restore the right cart whenever the authenticated identity changes.
  useEffect(() => {
    if (authLoading) return;
    const identity = userId === null ? "guest" : `user-${userId}`;
    if (loadedFor.current === identity) return;
    let cancelled = false;
    setLoading(true);

    async function prepare() {
      if (userId === null) {
        loadGuest();
        loadedFor.current = "guest";
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        const guest = readGuestCart();
        if (guest.length > 0) {
          await api.cart.sync(
            guest.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
          );
          writeGuestCart([]);
        }
        await loadApiCart();
      } catch {
        try {
          await loadApiCart();
        } catch {
          if (!cancelled) setItems([]);
        }
      }
      loadedFor.current = identity;
      if (!cancelled) setLoading(false);
    }

    void prepare();
    return () => {
      cancelled = true;
    };
  }, [authLoading, userId, loadGuest, loadApiCart]);

  // Persist guest changes to localStorage. Logged-in changes always come from the API.
  useEffect(() => {
    if (authLoading || userId !== null || loadedFor.current !== "guest") return;
    writeGuestCart(
      items.map(({ variantId, quantity, name, price, image, size, stock, productId }) => ({
        variantId,
        quantity,
        name,
        price,
        image,
        size,
        stock,
        productId,
      })),
    );
  }, [items, authLoading, userId]);

  const applyApi = useCallback(async (promise: Promise<{ cart: Cart }>) => {
    const { cart } = await promise;
    setItems(cart.items.map(fromApiLine));
  }, []);

  const add = useCallback(
    async (input: AddCartInput) => {
      if (input.stock <= 0) throw new ApiError("هذا المقاس نفد من المخزون", 409);
      if (input.quantity < 1) throw new ApiError("الكمية يجب أن تكون على الأقل 1", 400);
      if (userId !== null) {
        await applyApi(api.cart.add(input.variantId, input.quantity));
        return;
      }
      setItems((current) => {
        const existing = current.find((line) => line.variantId === input.variantId);
        const existingStock = existing?.stock ?? input.stock;
        const nextQuantity = Math.min(existingStock, (existing?.quantity ?? 0) + input.quantity);
        if (existing) {
          return current.map((line) =>
            line.variantId === input.variantId ? { ...line, quantity: nextQuantity, subtotal: line.price * nextQuantity } : line,
          );
        }
        return [...current, toLine({ ...input, quantity: Math.min(input.quantity, input.stock) })];
      });
    },
    [userId, applyApi],
  );

  const update = useCallback(
    async (variantId: number, quantity: number) => {
      if (userId !== null) {
        if (quantity <= 0) {
          await applyApi(api.cart.remove(variantId));
          return;
        }
        await applyApi(api.cart.update(variantId, quantity));
        return;
      }
      setItems((current) => {
        if (quantity <= 0) return current.filter((line) => line.variantId !== variantId);
        return current.map((line) => {
          if (line.variantId !== variantId) return line;
          const capped = Math.min(quantity, Math.max(1, line.stock));
          return { ...line, quantity: capped, subtotal: line.price * capped };
        });
      });
    },
    [userId, applyApi],
  );

  const remove = useCallback(
    async (variantId: number) => {
      if (userId !== null) {
        await applyApi(api.cart.remove(variantId));
        return;
      }
      setItems((current) => current.filter((line) => line.variantId !== variantId));
    },
    [userId, applyApi],
  );

  const clear = useCallback(async () => {
    if (userId !== null) {
      for (const line of items) {
        await applyApi(api.cart.remove(line.variantId));
      }
      return;
    }
    setItems([]);
  }, [userId, items, applyApi]);

  const sync = useCallback(async () => {
    if (userId === null) throw new ApiError("يجب تسجيل الدخول أولاً", 401);
    const guest = readGuestCart();
    if (guest.length === 0) return;
    await api.cart.sync(guest.map((item) => ({ variantId: item.variantId, quantity: item.quantity })));
    writeGuestCart([]);
    await loadApiCart();
  }, [userId, loadApiCart]);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  const value = useMemo<CartContextValue>(
    () => ({ items, count, total, loading, add, update, remove, clear, sync, reload: loadApiCart }),
    [items, count, total, loading, add, update, remove, clear, sync, loadApiCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
