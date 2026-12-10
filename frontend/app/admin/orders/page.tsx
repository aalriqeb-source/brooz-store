"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { AdminRoute } from "@/components/ProtectedRoute";
import { Price } from "@/components/Price";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import { formatDate, statusClasses, statusLabels } from "@/lib/format";
import type { OrderStatus, OrderSummaryItem } from "@/lib/types";

const statuses: OrderStatus[] = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

function AdminOrders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<OrderSummaryItem[]>([]);
  const [filter, setFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  async function load() {
    try {
      const { orders: items } = await api.admin.orders();
      setOrders(items);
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

  async function changeStatus(id: number, status: OrderStatus) {
    setUpdating(id);
    try {
      await api.admin.updateOrderStatus(id, status);
      setOrders((current) => current.map((order) => (order.id === id ? { ...order, status } : order)));
      showToast("تم تحديث حالة الطلب بنجاح");
    } catch (error) {
      showToast(errorMessage(error), "error");
    } finally {
      setUpdating(null);
    }
  }

  const visible = filter === "ALL" ? orders : orders.filter((order) => order.status === filter);

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-2 text-3xl font-black text-brand-ink sm:text-4xl">إدارة الطلبات</h1>
      <p className="mb-8 text-sm text-slate-500">تابع طلبات العملاء وحدّث حالتها في أي وقت.</p>

      <div className="mb-6 flex flex-wrap gap-2">
        {(["ALL", ...statuses] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              filter === status ? "bg-brand text-white" : "bg-white text-slate-600 hover:bg-brand/10"
            }`}
          >
            {status === "ALL" ? "كل الطلبات" : statusLabels[status]}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading label="جارٍ تحميل الطلبات..." />
      ) : visible.length === 0 ? (
        <EmptyState title="لا توجد طلبات" description="لم يتم إنشاء أي طلبات في هذا التصنيف بعد." icon={<ClipboardList className="h-8 w-8" />} actionLabel="لوحة التحكم" actionHref="/admin" />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-right text-sm">
            <thead className="bg-cream text-xs font-bold text-slate-500">
              <tr>
                <th className="p-4">رقم الطلب</th>
                <th className="p-4">العميل</th>
                <th className="p-4">التاريخ</th>
                <th className="p-4">المنتجات</th>
                <th className="p-4">الإجمالي</th>
                <th className="p-4">الحالة</th>
                <th className="p-4">تفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((order) => (
                <tr key={order.id} className="hover:bg-cream/50">
                  <td className="p-4 font-bold" dir="ltr">#{order.id}</td>
                  <td className="p-4 text-slate-600">{order.user?.name ?? "عميل"}</td>
                  <td className="p-4 text-xs text-slate-500">{formatDate(order.createdAt)}</td>
                  <td className="p-4" dir="ltr">{order.itemsCount}</td>
                  <td className="p-4"><Price value={order.total} className="text-sm text-brand" /></td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      disabled={updating === order.id}
                      onChange={(event) => void changeStatus(order.id, event.target.value as OrderStatus)}
                      className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold outline-none ${statusClasses[order.status] ?? "bg-slate-100"}`}
                    >
                      {statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
                    </select>
                  </td>
                  <td className="p-4">
                    <Link href={`/orders/${order.id}`} className="text-xs font-bold text-brand hover:underline">عرض</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminRoute>
      <AdminOrders />
    </AdminRoute>
  );
}
