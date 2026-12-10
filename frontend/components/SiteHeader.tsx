"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";

export function SiteHeader() {
  const router = useRouter();
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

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

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/products?search=${encodeURIComponent(term)}` : "/products");
    setMenuOpen(false);
  }

  async function handleLogout() {
    await logout();
    setUserOpen(false);
    setMenuOpen(false);
    showToast("تم تسجيل الخروج بنجاح");
    router.push("/");
  }

  const categoryLinks = (
    <>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/products?category=${category.slug}`}
          onClick={() => setMenuOpen(false)}
          className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-brand/10 hover:text-brand"
        >
          {category.name}
        </Link>
      ))}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/10">
      <div className="hidden bg-brand-ink text-white/90 sm:block">
        <div className="container-page flex items-center justify-between gap-4 py-2 text-[11px] font-semibold">
          <p className="flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-accent" /> توصيل سريع • جودة مضمونة • تجربة تسوق عصرية</p>
          <p dir="ltr" className="text-white/70">hello@brooz.store</p>
        </div>
      </div>
      <div className="bg-cream/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 lg:hidden"
          aria-label="القائمة"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <BrandLogo size="sm" className="shrink-0" />

        <nav className="hidden items-center gap-1 lg:flex">{categoryLinks}</nav>

        <form onSubmit={submitSearch} className="mr-auto hidden w-full max-w-xs md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن منتج..."
              aria-label="بحث عن منتج"
              className="w-full rounded-full border border-slate-200 bg-white py-2 pr-9 pl-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </form>

        <div className="mr-auto flex items-center gap-1 md:mr-0">
          <Link
            href="/wishlist"
            aria-label="المفضلة"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-white hover:text-rose-500"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            href="/cart"
            aria-label="سلة التسوق"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-white hover:text-brand"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -left-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-black text-white shadow" dir="ltr">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full bg-white px-2 py-1.5 text-sm font-bold text-slate-700 shadow-sm transition hover:text-brand"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <UserRound className="h-4 w-4" />
                </span>
                <span className="hidden max-w-24 truncate sm:inline">{user.name}</span>
              </button>
              {userOpen && (
                <div className="absolute left-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-100 bg-white p-1.5 text-sm shadow-xl">
                  <Link href="/orders" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-cream">
                    <Package className="h-4 w-4 text-brand" /> طلباتي
                  </Link>
                  <Link href="/wishlist" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-cream">
                    <Heart className="h-4 w-4 text-brand" /> المفضلة
                  </Link>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-700 hover:bg-cream">
                      <LayoutDashboard className="h-4 w-4 text-brand" /> لوحة التحكم
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-right font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> تسجيل الخروج
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-full bg-brand px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-ink sm:px-4 sm:text-sm"
            >
              <UserRound className="h-4 w-4" />
              دخول
            </Link>
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
          <form onSubmit={submitSearch} className="mb-3 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث عن منتج..."
                aria-label="بحث عن منتج"
                className="w-full rounded-full border border-slate-200 bg-cream py-2 pr-9 pl-4 text-sm outline-none focus:border-brand"
              />
            </div>
          </form>
          <nav className="flex flex-wrap gap-1">{categoryLinks}</nav>
        </div>
      )}
      </div>
    </header>
  );
}
