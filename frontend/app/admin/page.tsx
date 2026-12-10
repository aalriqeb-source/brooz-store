"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  ClipboardList,
  DollarSign,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { AdminRoute } from "@/components/ProtectedRoute";
import { Price } from "@/components/Price";
import { ProductImage } from "@/components/ProductImage";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import { formatDate, money, statusClasses, statusLabels } from "@/lib/format";
import type { AdminSummary, Product } from "@/lib/types";

function AdminDashboard() {
  const { showToast } = useToast();
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [summaryData, productData] = await Promise.all([
        api.admin.summary(),
        api.products.list({ limit: 100 }),
      ]);
      setSummary(summaryData);
      setProducts(productData.products);
    } catch (error) {
      showToast(errorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function deleteProduct(product: Product) {
    if (!window.confirm(`هل تريد حذف "${product.name}" نهائياً؟`)) return;
    try {
      await api.products.remove(product.id);
      showToast("تم حذف المنتج بنجاح");
      await load();
    } catch (error) {
      showToast(errorMessage(error), "error");
    }
  }

  if (loading) return <Loading label="جارٍ تحميل لوحة التحكم..." />;

  const stats = [
    { label: "إجمالي الطلبات", value: summary?.ordersCount ?? 0, icon: ClipboardList, color: "bg-brand/10 text-brand" },
    { label: "إجمالي المبيعات", value: `${money(summary?.totalSales ?? 0)} ₪`, icon: DollarSign, color: "bg-accent/15 text-accent" },
    { label: "منتجات منخفضة المخزون", value: summary?.lowStockCount ?? 0, icon: AlertTriangle, color: "bg-rose-100 text-rose-600" },
    { label: "عدد المنتجات", value: summary?.productsCount ?? products.length, icon: Boxes, color: "bg-emerald-100 text-emerald-600" },
  ];

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-brand-ink sm:text-4xl">لوحة التحكم</h1>
          <p className="mt-2 text-sm text-slate-500">نظرة شاملة على المتجر والمبيعات والمخزون.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/orders" className="btn-primary"><ShoppingCart className="h-4 w-4" /> إدارة الطلبات</Link>
          <Link href="/admin/products/new" className="btn-accent"><Plus className="h-4 w-4" /> منتج جديد</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card-surface flex items-center gap-4 p-5">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}><Icon className="h-6 w-6" /></span>
            <div>
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-black text-slate-800" dir="ltr">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[1.4fr_1fr]">
        <section className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <h2 className="text-lg font-black text-brand-ink">المنتجات</h2>
            <span className="text-xs text-slate-400">{products.length} منتج</span>
          </div>
          {products.length === 0 ? (
            <div className="p-5"><EmptyState title="لا توجد منتجات" actionLabel="أضف منتجاً" actionHref="/admin/products/new" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-right text-sm">
                <thead className="bg-cream text-xs font-bold text-slate-500">
                  <tr><th className="p-3">المنتج</th><th className="p-3">القسم</th><th className="p-3">السعر</th><th className="p-3">المخزون</th><th className="p-3">إجراءات</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-cream/60">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <ProductImage src={product.image} alt={product.name} className="h-10 w-10 rounded-lg" emoji="📦" />
                          <span className="font-bold text-slate-700">{product.name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-slate-500">{product.category?.name ?? "—"}</td>
                      <td className="p-3"><Price value={product.price} className="text-xs text-slate-700" /></td>
                      <td className="p-3" dir="ltr">
                        <span className={`rounded-full px-2 py-1 text-xs font-bold ${product.totalStock === 0 ? "bg-rose-100 text-rose-600" : product.totalStock < 5 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                          {product.totalStock}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Link href={`/admin/products/${product.id}/edit`} aria-label={`تعديل ${product.name}`} className="rounded-lg p-2 text-brand hover:bg-brand/10"><Pencil className="h-4 w-4" /></Link>
                          <button type="button" onClick={() => void deleteProduct(product)} aria-label={`حذف ${product.name}`} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <h2 className="text-lg font-black text-brand-ink">أحدث الطلبات</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-brand hover:underline">عرض الكل</Link>
          </div>
          {!summary?.recentOrders?.length ? (
            <p className="p-8 text-center text-sm text-slate-500">لا توجد طلبات حتى الآن.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {summary.recentOrders.map((order) => (
                <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center justify-between gap-3 p-4 transition hover:bg-cream/60">
                  <div>
                    <p className="text-sm font-bold text-slate-800" dir="ltr">#{order.id}</p>
                    <p className="text-[11px] text-slate-500">{order.user?.name ?? "عميل"} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Price value={order.total} className="text-sm text-brand" />
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusClasses[order.status] ?? "bg-slate-100"}`}>{statusLabels[order.status] ?? order.status}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminRoute>
      <AdminDashboard />
    </AdminRoute>
  );
}
