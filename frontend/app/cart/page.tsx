"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { Price } from "@/components/Price";
import { ProductImage } from "@/components/ProductImage";
import { QuantityStepper } from "@/components/QuantityStepper";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { errorMessage } from "@/lib/api";

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, total, count, loading, update, remove } = useCart();
  const { showToast } = useToast();

  async function changeQuantity(variantId: number, quantity: number) {
    try {
      await update(variantId, quantity);
    } catch (error) {
      showToast(errorMessage(error), "error");
    }
  }

  async function removeItem(variantId: number) {
    try {
      await remove(variantId);
      showToast("أُزيل المنتج من السلة");
    } catch (error) {
      showToast(errorMessage(error), "error");
    }
  }

  if (loading) return <Loading label="جارٍ تحميل السلة..." />;

  if (items.length === 0) {
    return (
      <div className="container-page py-14">
        <h1 className="mb-8 text-3xl font-black text-brand-ink">سلة التسوق</h1>
        <EmptyState
          title="سلتك فارغة"
          description="لم تضف أي منتج بعد. تصفّح متجرنا واختر ما يعجبك."
          actionLabel="ابدأ التسوق"
          actionHref="/products"
          icon={<ShoppingBag className="h-8 w-8" />}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-black text-brand-ink sm:text-4xl">سلة التسوق</h1>
        <span className="rounded-full bg-brand/10 px-4 py-2 text-sm font-bold text-brand">{count} منتج</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.key} className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <Link href={`/products/${item.productId}`} className="shrink-0">
                <ProductImage src={item.image} alt={item.name} className="h-28 w-full rounded-2xl sm:h-24 sm:w-28" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.productId}`} className="line-clamp-1 font-extrabold text-slate-800 hover:text-brand">
                  {item.name}
                </Link>
                <p className="mt-1 text-xs text-slate-500">المقاس: <span className="font-bold text-slate-700">{item.size}</span></p>
                <p className="mt-1 text-xs text-slate-500">سعر القطعة: <Price value={item.price} className="text-xs text-slate-600" /></p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <QuantityStepper
                    value={item.quantity}
                    max={Math.max(1, item.stock)}
                    onChange={(next) => void changeQuantity(item.variantId, next)}
                    size="sm"
                  />
                  <span className="text-[11px] text-slate-400">الحد الأقصى المتوفر: {item.stock}</span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <Price value={item.subtotal} className="text-lg text-brand" />
                <button
                  type="button"
                  onClick={() => void removeItem(item.variantId)}
                  className="flex items-center gap-1 text-xs font-bold text-rose-500 hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" /> حذف
                </button>
              </div>
            </div>
          ))}
          <Link href="/products" className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
            <ArrowLeft className="h-4 w-4" /> متابعة التسوق
          </Link>
        </div>

        <aside className="h-fit card-surface p-6 lg:sticky lg:top-28">
          <h2 className="mb-5 text-lg font-black text-brand-ink">ملخص الطلب</h2>
          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>عدد المنتجات</span><span className="font-bold" dir="ltr">{count}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>الشحن</span><span className="font-bold text-emerald-600">مجاني</span>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
            <span className="font-extrabold text-slate-800">الإجمالي</span>
            <Price value={total} className="text-2xl text-brand" />
          </div>
          <button
            type="button"
            onClick={() => router.push(user ? "/checkout" : "/login?next=/checkout")}
            className="btn-primary mt-6 w-full"
          >
            {user ? "إتمام الطلب" : "سجّل الدخول لإتمام الطلب"}
            <ArrowLeft className="h-4 w-4" />
          </button>
          <p className="mt-4 text-center text-[11px] text-slate-400">الدفع عند الاستلام — لا حاجة لبطاقة ائتمان</p>
        </aside>
      </div>
    </div>
  );
}
