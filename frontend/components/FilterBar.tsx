"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import type { Category } from "@/lib/types";

export type SortOption = "newest" | "price_asc" | "price_desc" | "rating";
export type ProductFilters = {
  search: string;
  category: string;
  size: string;
  minPrice: string;
  maxPrice: string;
  sort: SortOption;
};

export const defaultFilters: ProductFilters = {
  search: "",
  category: "",
  size: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

const sizes = ["XS", "S", "M", "L", "XL", "XXL", "شامل"];

const selectClass =
  "w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

export function FilterBar({
  categories,
  value,
  onChange,
  onReset,
}: {
  categories: Category[];
  value: ProductFilters;
  onChange: (next: Partial<ProductFilters>) => void;
  onReset: () => void;
}) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-800">
          <SlidersHorizontal className="h-5 w-5 text-brand" />
          تصفية المنتجات
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-bold text-brand transition hover:text-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          إعادة ضبط
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <label className="block xl:col-span-2">
          <span className="mb-1.5 block text-xs font-bold text-slate-500">بحث بالاسم</span>
          <input
            type="search"
            value={value.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="ابحث عن منتج..."
            className={selectClass}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-500">القسم</span>
          <select value={value.category} onChange={(event) => onChange({ category: event.target.value })} className={selectClass}>
            <option value="">كل الأقسام</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-500">المقاس</span>
          <select value={value.size} onChange={(event) => onChange({ size: event.target.value })} className={selectClass}>
            <option value="">كل المقاسات</option>
            {sizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-500">السعر الأدنى</span>
          <input
            type="number"
            min={0}
            value={value.minPrice}
            onChange={(event) => onChange({ minPrice: event.target.value })}
            placeholder="0"
            className={selectClass}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-500">السعر الأعلى</span>
          <input
            type="number"
            min={0}
            value={value.maxPrice}
            onChange={(event) => onChange({ maxPrice: event.target.value })}
            placeholder="∞"
            className={selectClass}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-500">الترتيب</span>
          <select
            value={value.sort}
            onChange={(event) => onChange({ sort: event.target.value as SortOption })}
            className={selectClass}
          >
            <option value="newest">الأحدث</option>
            <option value="price_asc">السعر: الأقل أولاً</option>
            <option value="price_desc">السعر: الأعلى أولاً</option>
            <option value="rating">الأعلى تقييماً</option>
          </select>
        </label>
      </div>
    </div>
  );
}
