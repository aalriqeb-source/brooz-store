"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { defaultFilters, FilterBar, type ProductFilters } from "@/components/FilterBar";
import { Loading } from "@/components/Loading";
import { ProductCard } from "@/components/ProductCard";
import { api, errorMessage } from "@/lib/api";
import type { Category, Product } from "@/lib/types";

type InitialState = ProductFilters & { page: number };

function parseParams(params: URLSearchParams): InitialState {
  const sort = params.get("sort") as ProductFilters["sort"] | null;
  return {
    search: params.get("search") ?? "",
    category: params.get("category") ?? "",
    size: params.get("size") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    sort: ["newest", "price_asc", "price_desc", "rating"].includes(sort ?? "") ? sort! : "newest",
    page: Math.max(1, Number(params.get("page")) || 1),
  };
}

function sameFilters(a: ProductFilters, b: ProductFilters): boolean {
  return (Object.keys(defaultFilters) as (keyof ProductFilters)[]).every((key) => a[key] === b[key]);
}

export function ProductsClient({ initial }: { initial: InitialState }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawParams = searchParams.toString();
  const [filters, setFilters] = useState<ProductFilters>({ ...initial });
  const [page, setPage] = useState(initial.page);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Keep the form in sync when navigation comes from the header or footer.
  useEffect(() => {
    const parsed = parseParams(new URLSearchParams(rawParams));
    setFilters((current) => (sameFilters(current, parsed) ? current : { ...parsed }));
    setPage((current) => (current === parsed.page ? current : parsed.page));
  }, [rawParams]);

  // Reflect filter changes in the URL (debounced for typed search input).
  useEffect(() => {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && !(key === "sort" && value === "newest")) query.set(key, String(value));
    });
    if (page > 1) query.set("page", String(page));
    const target = query.toString() ? `/products?${query.toString()}` : "/products";
    const current = rawParams ? `/products?${rawParams}` : "/products";
    if (target === current) return;
    const timer = window.setTimeout(() => router.replace(target, { scroll: false }), 250);
    return () => window.clearTimeout(timer);
  }, [filters, page, rawParams, router]);

  useEffect(() => {
    let active = true;
    api.categories
      .list()
      .then(({ categories: items }) => {
        if (active) setCategories(items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const timer = window.setTimeout(() => {
      api.products
        .list({ ...filters, page, limit: 12 })
        .then(({ products: items, pagination }) => {
          if (!active) return;
          setProducts(items);
          setTotal(pagination.total);
          setPages(pagination.pages);
        })
        .catch((err: unknown) => {
          if (active) setError(errorMessage(err));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [filters, page]);

  const activeCategory = useMemo(
    () => categories.find((category) => category.slug === filters.category)?.name,
    [categories, filters.category],
  );

  function change(patch: Partial<ProductFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  }

  function reset() {
    setFilters({ ...defaultFilters });
    setPage(1);
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8">
        <nav className="mb-2 text-xs font-semibold text-slate-400">
          <span className="hover:text-brand">الرئيسية</span> / <span className="text-brand">المنتجات</span>
        </nav>
        <h1 className="text-3xl font-black text-brand-ink sm:text-4xl">
          {activeCategory ? `منتجات ${activeCategory}` : "كل المنتجات"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">اكتشف تشكيلتنا الكاملة واختر ما يناسبك.</p>
      </div>

      <FilterBar categories={categories} value={filters} onChange={change} onReset={reset} />

      <div className="mb-5 mt-8 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">
          {loading ? "جارٍ البحث..." : `${total} منتج متاح`}
        </p>
        {(filters.search || filters.size || filters.minPrice || filters.maxPrice || filters.category) && !loading && (
          <button type="button" onClick={reset} className="text-xs font-bold text-brand hover:underline">
            مسح الفلاتر
          </button>
        )}
      </div>

      {loading ? (
        <Loading label="جارٍ تحميل المنتجات..." />
      ) : error ? (
        <EmptyState title="تعذّر تحميل المنتجات" description={error} actionLabel="إعادة المحاولة" actionHref="/products" />
      ) : products.length === 0 ? (
        <EmptyState
          title="لا توجد منتجات مطابقة"
          description="جرّب تغيير كلمة البحث أو تعديل المقاس ونطاق السعر للعثور على ما تريد."
          actionLabel="عرض كل المنتجات"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}

      {pages > 1 && !loading && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-brand disabled:opacity-30"
            aria-label="الصفحة السابقة"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold text-slate-600" dir="ltr">
            {page} / {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((current) => Math.min(pages, current + 1))}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-brand disabled:opacity-30"
            aria-label="الصفحة التالية"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
