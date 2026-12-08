"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingBag } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { Price } from "@/components/Price";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { api, errorMessage } from "@/lib/api";
import { formatDate, statusClasses, statusLabels } from "@/lib/format";
import type { OrderSummaryItem } from "@/lib/types";

function OrdersContent() {
  const [orders, setOrders] = useState<OrderSummaryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.orders
      .list()
      .then(({ orders: items }) => {
        if (active) setOrders(items);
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
  }, []);

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-2 text-3xl font-black text-brand-ink sm:text-4xl">طلباتي</h1>
      <p className="mb-8 text-sm text-slate-500">تابع حالة طلباتك وسجل مشترياتك.</p>

      {loading ? (
        <Loading label="جارٍ تحميل الطلبات..." />
      ) : error ? (
        <EmptyState title="تعذّر تحميل الطلبات" description={error} actionLabel="العودة للمتجر" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="لا توجد طلبات بعد"
          description="عند إتمام أول طلب ستتمكن من متابعة حالته من هنا."
          actionLabel="ابدأ التسوق"
          actionHref="/products"
          icon={<ShoppingBag className="h-8 w-8" />}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="card-surface flex flex-wrap items-center justify-between gap-4 p-5 transition hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <Package className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-extrabold text-slate-800" dir="ltr">#{order.id}</p>
                  <p className="text-xs text-slate-500">{formatDate(order.createdAt)} · {order.itemsCount} منتج</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusClasses[order.status] ?? "bg-slate-100 text-slate-600"}`}>
                  {statusLabels[order.status] ?? order.status}
                </span>
                <Price value={order.total} className="text-lg text-brand" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
