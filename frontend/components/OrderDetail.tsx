"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, Package, Phone } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { Price } from "@/components/Price";
import { ProductImage } from "@/components/ProductImage";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { api, errorMessage } from "@/lib/api";
import { formatDate, statusClasses, statusLabels } from "@/lib/format";
import type { Order } from "@/lib/types";

function OrderDetailContent({ id, success }: { id: string; success: boolean }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.orders
      .get(id)
      .then(({ order: data }) => {
        if (active) setOrder(data);
      })
      .catch((err: unknown) => {
        if (active) setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loading label="جارٍ تحميل تفاصيل الطلب..." />;
  if (!order) {
    return (
      <div className="container-page py-12">
        <EmptyState title="الطلب غير موجود" description={error || "لم نعثر على هذا الطلب."} actionLabel="طلباتي" actionHref="/orders" />
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      {success && (
        <div className="mb-8 flex items-start gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" />
          <div>
            <h2 className="text-lg font-black">تم تأكيد طلبك بنجاح!</h2>
            <p className="mt-1 text-sm">سنجهّز طلبك ونوافيك بتفاصيل التوصيل. يمكنك متابعة الحالة من هذه الصفحة.</p>
          </div>
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-brand-ink sm:text-4xl">تفاصيل الطلب</h1>
          <p className="mt-2 text-sm text-slate-500">رقم الطلب <span className="font-bold" dir="ltr">#{order.id}</span> · {formatDate(order.createdAt)}</p>
        </div>
        <span className={`rounded-full px-4 py-2 text-sm font-bold ${statusClasses[order.status] ?? "bg-slate-100 text-slate-600"}`}>
          {statusLabels[order.status] ?? order.status}
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <section className="card-surface p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-black text-brand-ink"><Package className="h-5 w-5 text-brand" /> المنتجات</h2>
          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <ProductImage src={item.productImage} alt={item.productName} className="h-16 w-16 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-800">{item.productName}</p>
                  <p className="text-xs text-slate-500">المقاس: {item.size} · الكمية: {item.quantity}</p>
                </div>
                <Price value={item.subtotal} className="shrink-0 text-slate-700" />
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="card-surface p-6">
            <h2 className="mb-4 text-lg font-black text-brand-ink">بيانات التوصيل</h2>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {order.shippingAddress}، {order.city}</li>
              <li className="flex items-center gap-2" dir="ltr"><Phone className="h-4 w-4 text-brand" /> {order.phone}</li>
              {order.notes && <li className="rounded-xl bg-cream p-3 text-xs">{order.notes}</li>}
            </ul>
          </section>
          <section className="card-surface p-6">
            <h2 className="mb-4 text-lg font-black text-brand-ink">الملخص المالي</h2>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex justify-between"><span>المجموع الفرعي</span><Price value={order.subtotal} className="text-sm text-slate-700" /></div>
              <div className="flex justify-between"><span>الخصم</span><span dir="ltr">-{Number(order.discount || 0).toFixed(2)} ₪</span></div>
              <div className="flex justify-between border-t border-slate-100 pt-4 font-black text-brand"><span>الإجمالي</span><Price value={order.total} className="text-xl text-brand" /></div>
            </div>
          </section>
          <Link href="/orders" className="btn-primary w-full">العودة إلى طلباتي</Link>
        </div>
      </div>
    </div>
  );
}

export function OrderDetail({ id, success }: { id: string; success: boolean }) {
  return (
    <ProtectedRoute>
      <OrderDetailContent id={id} success={success} />
    </ProtectedRoute>
  );
}
