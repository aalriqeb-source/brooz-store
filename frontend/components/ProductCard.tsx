"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { Price } from "@/components/Price";
import { ProductImage } from "@/components/ProductImage";
import { Rating } from "@/components/Rating";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useWishlist } from "@/context/WishlistContext";
import { errorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { showToast } = useToast();
  const { isFavorite, toggle } = useWishlist();
  const [busy, setBusy] = useState(false);

  const available = (product.variants ?? []).filter((variant) => variant.stock > 0);
  const inStock = available.length > 0;
  const favorite = isFavorite(product.id);

  async function handleAdd() {
    if (!inStock) return;
    const variant = available[0];
    setBusy(true);
    try {
      await add({
        variantId: variant.id,
        quantity: 1,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        size: variant.size,
        stock: variant.stock,
        productId: product.id,
      });
      showToast("أُضيف المنتج إلى السلة بنجاح");
    } catch (error) {
      showToast(errorMessage(error), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <button
        type="button"
        onClick={() => void toggle(product.id)}
        aria-label={favorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 ${
          favorite ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
        }`}
      >
        <Heart className={`h-4.5 w-4.5 ${favorite ? "fill-current" : ""}`} />
      </button>

      {!inStock && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-slate-800/85 px-3 py-1 text-[11px] font-bold text-white">
          نفد المخزون
        </span>
      )}

      <Link href={`/products/${product.id}`} className="block">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-[4/3] w-full transition duration-500 group-hover:scale-105"
          emoji={product.category?.slug === "home" ? "🏠" : product.category?.slug === "accessories" ? "👜" : "👕"}
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <span className="mb-2 w-fit rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand">
            {product.category.name}
          </span>
        )}
        <Link href={`/products/${product.id}`} className="line-clamp-2 text-base font-bold text-slate-800 transition hover:text-brand">
          {product.name}
        </Link>
        <Rating value={product.ratingAvg} count={product.reviewsCount} className="mt-2" />
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <Price value={product.price} className="text-lg text-brand-ink" />
          <button
            type="button"
            disabled={!inStock || busy}
            onClick={() => void handleAdd()}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            aria-label="إضافة إلى السلة"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
