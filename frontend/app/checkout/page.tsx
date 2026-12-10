"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, Tag, X } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { Price } from "@/components/Price";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import type { PromoResult } from "@/lib/types";

function CheckoutContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, total, count, loading, reload } = useCart();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    shippingAddress: user?.address ?? "",
    city: user?.city ?? "",
    phone: user?.phone ?? "",
    notes: "",
  });
  const [promoCode, setPromoCode] = useState("");
  const [promo, setPromo] = useState<PromoResult | null>(null);
  const [promoBusy, setPromoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const finalTotal = promo?.valid ? promo.total : total;

  function updateField(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function applyPromo() {
    if (!promoCode.trim()) return;
    setPromoBusy(true);
    try {
      const result = await api.promo.validate(promoCode.trim(), total);
      setPromo(result);
      showToast(result.message, result.valid ? "success" : "error");
    } catch (error) {
      showToast(errorMessage(error), "error");
    } finally {
      setPromoBusy(false);
    }
  }

  async function placeOrder(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const { order } = await api.orders.create({
        shippingAddress: form.shippingAddress.trim(),
        city: form.city.trim(),
        phone: form.phone.trim(),
        notes: form.notes.trim(),
        promoCode: promo?.valid ? promoCode.trim() : undefined,
      });
      await reload();
      showToast("تم تأكيد طلبك بنجاح!");
      router.push(`/orders/${order.id}?success=1`);
    } catch (error) {
      showToast(errorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loading label="جارٍ تحميل السلة..." />;

  if (items.length === 0) {
    return (
      <div className="container-page py-14">
        <EmptyState title="لا يمكن إتمام الطلب" description="سلتك فارغة. أضف منتجات أولاً ثم عد إلى هنا." actionLabel="تصفّح المنتجات" />
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-2 text-3xl font-black text-brand-ink sm:text-4xl">إتمام الطلب</h1>
      <p className="mb-8 text-sm text-slate-500">أكمل بيانات التوصيل وسيتم حفظ طلبك بانتظار التأكيد.</p>

      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card-surface p-6">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-black text-brand-ink">
              <Lock className="h-5 w-5 text-brand" /> بيانات التوصيل
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">العنوان الكامل *</span>
                <input
                  required
                  value={form.shippingAddress}
                  onChange={(event) => updateField("shippingAddress", event.target.value)}
                  placeholder="الشارع، رقم المنزل، الحي"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </label>
              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">المدينة *</span>
                <input
                  required
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  placeholder="مثال: رام الله"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </label>
              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">رقم الجوال *</span>
                <input
                  required
                  type="tel"
                  dir="ltr"
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="05xxxxxxxx"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">ملاحظات (اختياري)</span>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(event) => updateField("notes", event.target.value)}
                  placeholder="أي تفاصيل تساعدنا في التوصيل"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </label>
            </div>
          </section>

          <section className="card-surface p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-brand-ink">
              <Tag className="h-5 w-5 text-accent" /> كود الخصم
            </h2>
            <div className="flex flex-wrap gap-3">
              <input
                value={promoCode}
                onChange={(event) => {
                  setPromoCode(event.target.value);
                  setPromo(null);
                }}
                placeholder="BROOZ10"
                dir="ltr"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-left text-sm uppercase outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
              <button type="button" onClick={() => void applyPromo()} disabled={promoBusy} className="btn-primary disabled:opacity-50">
                {promoBusy ? "جارٍ التحقق..." : "تطبيق"}
              </button>
            </div>
            {promo && (
              <p className={`mt-3 flex items-center gap-2 text-sm font-bold ${promo.valid ? "text-emerald-600" : "text-rose-500"}`}>
                {promo.valid && <CheckCircle2 className="h-4 w-4" />}
                {promo.message}
                {promo.valid && (
                  <button type="button" onClick={() => { setPromo(null); setPromoCode(""); }} className="mr-auto text-slate-400 hover:text-rose-500" aria-label="إزالة الكود">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </p>
            )}
          </section>
        </div>

        <aside className="h-fit card-surface p-6 lg:sticky lg:top-28">
          <h2 className="mb-5 text-lg font-black text-brand-ink">ملخص الطلب</h2>
          <div className="max-h-64 space-y-3 overflow-y-auto pl-1">
            {items.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3 text-sm">
                <span className="line-clamp-1 text-slate-600">{item.name} <span className="text-slate-400">× {item.quantity}</span></span>
                <span className="shrink-0 font-bold text-slate-700" dir="ltr">{item.subtotal.toFixed(2)} ₪</span>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm">
            <div className="flex items-center justify-between text-slate-600"><span>عدد القطع</span><span dir="ltr">{count}</span></div>
            <div className="flex items-center justify-between text-slate-600"><span>المجموع الفرعي</span><Price value={total} className="text-sm text-slate-700" /></div>
            {promo?.valid && (
              <div className="flex items-center justify-between text-emerald-600"><span>الخصم ({promoCode})</span><span dir="ltr">-{promo.discount.toFixed(2)} ₪</span></div>
            )}
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
            <span className="font-extrabold text-slate-800">الإجمالي</span>
            <Price value={finalTotal} className="text-2xl text-brand" />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
            {submitting ? "جارٍ تأكيد الطلب..." : "تأكيد الطلب"}
          </button>
          <p className="mt-4 text-center text-[11px] text-slate-400">
            بتأكيد الطلب أنت توافق على شروط المتجر. <Link href="/cart" className="text-brand hover:underline">العودة للسلة</Link>
          </p>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
