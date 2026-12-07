"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import type { Product } from "@/lib/types";

interface WishlistContextValue {
  ids: number[];
  products: Product[];
  loading: boolean;
  isFavorite: (productId: number) => boolean;
  toggle: (productId: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [ids, setIds] = useState<number[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setIds([]);
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const { products: items } = await api.wishlist.list();
      setProducts(items);
      setIds(items.map((item) => item.id));
    } catch (error) {
      showToast(errorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const isFavorite = useCallback((productId: number) => ids.includes(productId), [ids]);

  const toggle = useCallback(
    async (productId: number) => {
      if (!user) {
        showToast("سجّل الدخول لحفظ المنتجات في المفضلة", "info");
        router.push("/login?next=/wishlist");
        return;
      }
      const wasFavorite = ids.includes(productId);
      setIds((current) =>
        wasFavorite ? current.filter((id) => id !== productId) : [...current, productId],
      );
      try {
        const result = wasFavorite
          ? await api.wishlist.remove(productId)
          : await api.wishlist.add(productId);
        setIds(result.productIds);
        showToast(wasFavorite ? "أُزيل من المفضلة" : "أُضيف إلى المفضلة");
        const { products: items } = await api.wishlist.list();
        setProducts(items);
      } catch (error) {
        setIds((current) =>
          wasFavorite ? [...current, productId] : current.filter((id) => id !== productId),
        );
        showToast(errorMessage(error), "error");
      }
    },
    [user, ids, router, showToast],
  );

  const value = useMemo(
    () => ({ ids, products, loading, isFavorite, toggle, refresh }),
    [ids, products, loading, isFavorite, toggle, refresh],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return context;
}
