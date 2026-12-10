"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { ProductCard } from "@/components/ProductCard";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useWishlist } from "@/context/WishlistContext";

function WishlistContent() {
  const { products, loading } = useWishlist();

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="mb-2 text-3xl font-black text-brand-ink sm:text-4xl">قائمة المفضلة</h1>
      <p className="mb-8 text-sm text-slate-500">المنتجات التي أعجبتك محفوظة هنا لتعود إليها وقت ما تشاء.</p>
      {loading ? (
        <Loading label="جارٍ تحميل المفضلة..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="قائمة المفضلة فارغة"
          description="اضغط على رمز القلب في أي منتج لإضافته إلى قائمتك المفضلة."
          actionLabel="تصفّح المنتجات"
          actionHref="/products"
          icon={<Heart className="h-8 w-8" />}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
      <div className="mt-10 text-center">
        <Link href="/products" className="text-sm font-bold text-brand hover:underline">متابعة التسوق ←</Link>
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <ProtectedRoute>
      <WishlistContent />
    </ProtectedRoute>
  );
}
