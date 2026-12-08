"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Heart, MessageSquareQuote, ShoppingBag, Star, Truck } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { Price } from "@/components/Price";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Rating } from "@/components/Rating";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useWishlist } from "@/context/WishlistContext";
import { api, errorMessage } from "@/lib/api";
import type { Product, Review } from "@/lib/types";

export function ProductDetail({ id }: { id: string }) {
  const { user } = useAuth();
  const { add } = useCart();
  const { showToast } = useToast();
  const { isFavorite, toggle } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  async function loadReviews(productId: number) {
    try {
      const { reviews: items } = await api.products.reviews(productId);
      setReviews(items);
    } catch {
      setReviews([]);
    }
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.products
      .get(id)
      .then(async ({ product: item }) => {
        if (!active) return;
        setProduct(item);
        const firstAvailable = item.variants?.find((variant) => variant.stock > 0);
        setSelectedVariant(firstAvailable?.id ?? item.variants?.[0]?.id ?? null);
        await loadReviews(item.id);
        const relatedItems = item.related?.length
          ? item.related
          : item.category
            ? (await api.products.list({ category: item.category.slug, limit: 5 })).products.filter((p) => p.id !== item.id)
            : [];
        if (active) setRelated(relatedItems.slice(0, 4));
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const variant = useMemo(
    () => product?.variants?.find((item) => item.id === selectedVariant) ?? null,
    [product, selectedVariant],
  );
  const images = useMemo(() => {
    if (!product) return [];
    return [product.image, ...(product.images ?? [])].filter((src): src is string => Boolean(src));
  }, [product]);

  async function handleAdd() {
    if (!product || !variant) return;
    setBusy(true);
    try {
      await add({
        variantId: variant.id,
        quantity,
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

  async function submitReview(event: React.FormEvent) {
    event.preventDefault();
    if (!product || !comment.trim()) return;
    setReviewBusy(true);
    try {
      await api.products.addReview(product.id, { rating, comment: comment.trim() });
      setComment("");
      showToast("شكراً لك! تم نشر تقييمك");
      await loadReviews(product.id);
      const { product: updated } = await api.products.get(product.id);
      setProduct(updated);
    } catch (error) {
      showToast(errorMessage(error), "error");
    } finally {
      setReviewBusy(false);
    }
  }

  if (loading) return <Loading label="جارٍ تحميل تفاصيل المنتج..." />;
  if (!product) {
    return (
      <div className="container-page py-12">
        <EmptyState title="المنتج غير موجود" description="ربما تم حذف هذا المنتج أو أن الرابط غير صحيح." actionLabel="العودة للمنتجات" />
      </div>
    );
  }

  const soldOut = !product.variants?.some((item) => item.stock > 0);

  return (
    <div className="container-page py-10 sm:py-14">
      <nav className="mb-6 text-xs font-semibold text-slate-400">
        <Link href="/" className="hover:text-brand">الرئيسية</Link> /{" "}
        <Link href="/products" className="hover:text-brand">المنتجات</Link> /{" "}
        <span className="text-brand">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="card-surface overflow-hidden p-3">
            <ProductImage
              src={images[activeImage] ?? product.image}
              alt={product.name}
              className="aspect-square w-full rounded-2xl"
              emoji={product.category?.slug === "home" ? "🏠" : product.category?.slug === "accessories" ? "👜" : "👕"}
            />
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`overflow-hidden rounded-2xl border-2 transition ${index === activeImage ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}
                  aria-label={`صورة ${index + 1}`}
                >
                  <ProductImage src={src} alt={`${product.name} - صورة ${index + 1}`} className="h-20 w-20" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.category && (
            <Link href={`/products?category=${product.category.slug}`} className="text-sm font-bold text-brand hover:underline">
              {product.category.name}
            </Link>
          )}
          <h1 className="mt-2 text-3xl font-black text-brand-ink sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Rating value={product.ratingAvg} count={product.reviewsCount} />
            <span className="text-xs text-slate-400">{product.reviewsCount} تقييم</span>
          </div>
          <Price value={product.price} className="mt-5 text-3xl text-brand" />

          <p className="mt-5 leading-8 text-slate-600">{product.description}</p>

          <div className="mt-7">
            <h2 className="mb-3 text-sm font-extrabold text-slate-800">اختر المقاس</h2>
            <div className="flex flex-wrap gap-2">
              {(product.variants ?? []).map((item) => {
                const disabled = item.stock <= 0;
                const selected = selectedVariant === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedVariant(item.id);
                      setQuantity(1);
                    }}
                    title={disabled ? "نفد المخزون" : `المتوفر: ${item.stock}`}
                    className={`min-w-14 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                      disabled
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                        : selected
                          ? "border-brand bg-brand text-white shadow-md shadow-brand/20"
                          : "border-slate-200 bg-white text-slate-700 hover:border-brand"
                    }`}
                  >
                    {item.size}
                    {disabled && <span className="mr-1 text-[9px] font-semibold no-underline">(نفد)</span>}
                  </button>
                );
              })}
            </div>
            {variant && variant.stock > 0 && (
              <p className="mt-2 text-xs font-semibold text-emerald-600">متوفر: {variant.stock} قطع</p>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div>
              <span className="mb-2 block text-xs font-bold text-slate-500">الكمية</span>
              <QuantityStepper value={quantity} max={Math.max(1, variant?.stock ?? 1)} onChange={setQuantity} disabled={soldOut} />
            </div>
            <button
              type="button"
              onClick={() => void handleAdd()}
              disabled={busy || soldOut || !variant || variant.stock <= 0}
              className="btn-accent mt-5"
            >
              <ShoppingBag className="h-4 w-4" />
              {soldOut ? "نفد المخزون" : busy ? "جارٍ الإضافة..." : "أضف إلى السلة"}
            </button>
            <button
              type="button"
              onClick={() => void toggle(product.id)}
              aria-label="إضافة إلى المفضلة"
              className={`mt-5 flex h-12 w-12 items-center justify-center rounded-full border transition ${
                isFavorite(product.id) ? "border-rose-200 bg-rose-50 text-rose-500" : "border-slate-200 bg-white text-slate-400 hover:text-rose-500"
              }`}
            >
              <Heart className={`h-5 w-5 ${isFavorite(product.id) ? "fill-current" : ""}`} />
            </button>
          </div>

          <div className="mt-7 flex items-center gap-2 rounded-2xl bg-brand/5 p-4 text-sm font-semibold text-brand-ink">
            <Truck className="h-5 w-5 text-brand" /> توصيل سريع لجميع المدن — استلم طلبك خلال أيام
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="card-surface p-6">
          <h2 className="flex items-center gap-2 text-xl font-black text-brand-ink">
            <MessageSquareQuote className="h-5 w-5 text-accent" /> آراء العملاء
          </h2>
          <p className="mt-2 text-sm text-slate-500">شاركنا رأيك ساعد الآخرين في الاختيار.</p>
          {user ? (
            <form onSubmit={submitReview} className="mt-5 space-y-4">
              <div>
                <span className="mb-2 block text-xs font-bold text-slate-600">تقييمك</span>
                <div className="flex gap-1" dir="ltr">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => setRating(star)} aria-label={`${star} نجوم`}>
                      <Star className={`h-7 w-7 ${star <= rating ? "fill-accent text-accent" : "text-slate-300"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                required
                rows={3}
                placeholder="اكتب رأيك عن المنتج..."
                className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
              <button type="submit" disabled={reviewBusy} className="btn-primary">
                {reviewBusy ? "جارٍ الإرسال..." : "إرسال التقييم"} <Check className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <p className="mt-5 rounded-2xl bg-cream p-4 text-sm text-slate-600">
              <Link href="/login?next=/products/" className="font-bold text-brand hover:underline">سجّل الدخول</Link> لتتمكن من كتابة تقييم.
            </p>
          )}
        </div>
        <div className="card-surface p-6">
          {reviews.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">لا توجد تقييمات بعد. كن أول من يشارك رأيه!</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reviews.map((review) => (
                <div key={review.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-extrabold text-slate-800">{review.user?.name ?? "مستخدم"}</span>
                    <Rating value={review.rating} />
                  </div>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{review.comment}</p>
                  <span className="mt-1 block text-[11px] text-slate-400">{new Date(review.createdAt).toLocaleDateString("ar")}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-black text-brand-ink">قد يعجبك أيضاً</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
