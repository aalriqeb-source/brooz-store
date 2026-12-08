"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Gem,
  Headphones,
  PackageCheck,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { BrandMark } from "@/components/BrandLogo";
import { Loading } from "@/components/Loading";
import { ProductCard } from "@/components/ProductCard";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import type { Category, Product } from "@/lib/types";

const categoryEmoji: Record<string, string> = {
  men: "👔",
  women: "👗",
  accessories: "👜",
  home: "🏡",
};

const testimonials = [
  { name: "سارة م.", role: "عميلة موثقة", text: "التجربة كانت سلسة من أول المنتج لحد الاستلام. التغليف أنيق والجودة أعلى مما توقعت.", rating: 5 },
  { name: "محمد ع.", role: "عميل موثق", text: "أحببت تنوع الأقسام وسهولة الطلب. المقاسات واضحة والتوصيل وصل بسرعة.", rating: 5 },
  { name: "لينا ح.", role: "عميلة موثقة", text: "تصميم المتجر رائع والمنتجات مختارة بذوق. أكيد رح أطلب مرة ثانية.", rating: 5 },
];

export default function HomePage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      api.categories.list(),
      api.products.list({ limit: 8, sort: "rating" }),
      api.products.list({ limit: 4, sort: "newest" }),
    ])
      .then(([categoryData, featuredData, newestData]) => {
        if (!active) return;
        setCategories(categoryData.categories);
        setFeatured(featuredData.products);
        setNewArrivals(newestData.products);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#06363b] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(239,155,15,.28),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,.12),transparent_30%)]" />
        <div className="container-page relative grid items-center gap-12 py-16 md:py-20 lg:grid-cols-2 lg:py-24">
          <div className="max-w-2xl">
            <span className="section-kicker border border-white/10 bg-white/10 text-amber-200">
              <Sparkles className="h-4 w-4" /> مجموعة مختارة بأسلوب عالمي
            </span>
            <h1 className="mt-6 text-4xl font-black leading-[1.25] sm:text-5xl lg:text-6xl">
              ارتقِ بأسلوبك مع <span className="text-accent">Brooz</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/78 sm:text-lg">
              متجر عصري يجمع الملابس، الإكسسوارات، ومستلزمات المنزل في تجربة تسوق أنيقة وسهلة. جودة تُلاحظ، تفاصيل تُحب، وتوصيل يصل إليك بثقة.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-accent">
                تسوّق الآن <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link href="/products?sort=newest" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                اكتشف الجديد
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
              {[
                { value: "16+", label: "منتج مختار" },
                { value: "4", label: "أقسام رئيسية" },
                { value: "24/7", label: "تجربة سلسة" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur">
                  <div dir="ltr" className="text-2xl font-black text-accent">{stat.value}</div>
                  <div className="mt-1 text-xs font-semibold text-white/70">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-br from-accent/30 to-transparent blur-2xl" />
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-sm">
              <div className="mb-5 flex items-center justify-between">
                <BrandMark className="h-12 w-12" />
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/80">Premium Selection</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { emoji: "👔", title: "ستايل رجالي", cls: "from-amber-100 to-orange-200" },
                  { emoji: "👗", title: "أناقة نسائية", cls: "from-rose-100 to-pink-200" },
                  { emoji: "👜", title: "إكسسوارات", cls: "from-teal-100 to-emerald-200" },
                  { emoji: "🏡", title: "لمسة منزل", cls: "from-stone-100 to-amber-100" },
                ].map((item) => (
                  <div key={item.title} className={`group rounded-3xl bg-gradient-to-br ${item.cls} p-4 text-slate-800`}>
                    <div className="flex h-28 items-center justify-center text-6xl transition duration-300 group-hover:scale-110">{item.emoji}</div>
                    <p className="text-center text-sm font-extrabold">{item.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-y border-slate-100 bg-white">
        <div className="container-page grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          {[
            { icon: Truck, text: "توصيل سريع وموثوق" },
            { icon: ShieldCheck, text: "دفع وتسوق آمن" },
            { icon: PackageCheck, text: "جودة مختارة بعناية" },
            { icon: Headphones, text: "دعم جاهز لخدمتك" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center justify-center gap-2 text-center text-sm font-bold text-slate-700">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand"><Icon className="h-4 w-4" /></span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-16 sm:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-kicker">تسوّق حسب القسم</span>
            <h2 className="section-title">كل ما تحتاجه في مكان واحد</h2>
          </div>
          <Link href="/products" className="text-sm font-bold text-brand hover:text-accent">عرض كل المنتجات ←</Link>
        </div>
        {categories.length === 0 ? (
          <Loading label="جارٍ تحميل الأقسام..." />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`} className="group card-surface overflow-hidden p-5 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                <div className="mb-4 flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br from-brand/10 via-cream to-accent/15 text-5xl transition duration-300 group-hover:scale-105 sm:text-6xl">
                  {categoryEmoji[category.slug] ?? "🛍️"}
                </div>
                <h3 className="text-lg font-extrabold text-slate-800">{category.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-500">{category.description || "اكتشف تشكيلة مميزة"}</p>
                <div className="mt-4 flex items-center justify-between text-xs font-bold">
                  <span className="text-brand">{category.productCount ?? 0} منتج</span>
                  <span className="text-accent">تصفّح</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Promo banners */}
      <section className="container-page pb-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand to-brand-ink p-8 text-white lg:col-span-2">
            <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-2xl" />
            <p className="text-sm font-bold text-accent">عرض خاص</p>
            <h3 className="mt-2 max-w-lg text-3xl font-black leading-snug">خصم 10% على طلبك الأول</h3>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/75">استخدم كود الخصم <span dir="ltr" className="rounded-md bg-white/15 px-2 py-1 font-black text-accent">BROOZ10</span> عند إتمام الطلب واستمتع بتجربة تسوق مميزة.</p>
            <Link href="/products" className="btn-accent mt-6">ابدأ التسوق</Link>
          </div>
          <div className="rounded-[2rem] bg-sand p-8">
            <p className="text-sm font-bold text-brand">Brooz Selection</p>
            <h3 className="mt-2 text-2xl font-black text-brand-ink">قطع تُكمّل يومك</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">من الإطلالة اليومية إلى تفاصيل منزلك، اخترنا لك منتجات تجمع العملية والجمال.</p>
            <Link href="/products?sort=newest" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-accent">شاهد الجديد <ArrowLeft className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="bg-white/60 py-16 sm:py-20">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="section-kicker">الأكثر تميزاً</span>
              <h2 className="section-title">منتجات نثق بها</h2>
            </div>
            <Link href="/products" className="text-sm font-bold text-brand hover:text-accent">شاهد المزيد ←</Link>
          </div>
          {loading ? <Loading /> : featured.length === 0 ? <p className="card-surface p-10 text-center text-sm text-slate-500">لا توجد منتجات لعرضها حالياً.</p> : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {featured.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page py-16 sm:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-kicker">وصل حديثاً</span>
            <h2 className="section-title">جديد Brooz</h2>
          </div>
          <Link href="/products?sort=newest" className="text-sm font-bold text-brand hover:text-accent">تصفح الجديد ←</Link>
        </div>
        {loading ? <Loading /> : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {newArrivals.map((product) => <ProductCard key={`new-${product.id}`} product={product} />)}
          </div>
        )}
      </section>

      {/* Testimonials */}
      <section className="bg-brand-ink py-16 text-white sm:py-20">
        <div className="container-page">
          <div className="mb-10 text-center">
            <span className="section-kicker border border-white/10 bg-white/10 text-amber-200">آراء العملاء</span>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">تجارب حقيقية، ثقة أكبر</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <article key={item.name} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <Quote className="h-8 w-8 text-accent/80" />
                <p className="mt-4 text-sm leading-7 text-white/80">{item.text}</p>
                <div className="mt-5 flex items-center gap-1 text-accent">
                  {Array.from({ length: item.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <div className="mt-4 border-t border-white/10 pt-4">
                  <p className="font-bold text-white">{item.name}</p>
                  <p className="text-xs text-white/55">{item.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Brand story / values */}
      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-8 sm:p-10">
            <span className="section-kicker">لماذا Brooz؟</span>
            <h2 className="section-title">تصميم عالمي، تجربة قريبة</h2>
            <p className="mt-5 text-sm leading-8 text-slate-600">
              في Brooz نؤمن أن التسوق الإلكتروني يجب أن يكون بسيطاً، جميلاً، وموثوقاً. لذلك نبني تجربة تجمع بين الهوية العصرية، اختيار المنتجات بعناية، ووضوح التفاصيل في كل خطوة.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Gem, title: "اختيار مدروس", text: "منتجات بمعايير جودة وأناقة." },
                { icon: BadgeCheck, title: "ثقة ووضوح", text: "أسعار ومعلومات واضحة." },
                { icon: ShieldCheck, title: "تجربة آمنة", text: "حماية واهتمام ببياناتك." },
                { icon: Truck, title: "وصول سريع", text: "من الطلب حتى بابك." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl bg-cream p-4">
                  <Icon className="h-5 w-5 text-brand" />
                  <p className="mt-3 font-extrabold text-slate-800">{title}</p>
                  <p className="mt-1 text-xs leading-6 text-slate-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sand via-white to-brand/10 p-8 sm:p-10">
            <div className="absolute left-6 top-6 opacity-10"><BrandMark className="h-40 w-40" /></div>
            <p className="text-sm font-bold text-brand">Our Promise</p>
            <h3 className="mt-3 text-3xl font-black leading-snug text-brand-ink">نختار لك ما يستحق أن يكون في حياتك.</h3>
            <div className="mt-8 space-y-4">
              {["تشكيلات متنوعة للرجال والنساء.", "إكسسوارات تُكمل إطلالتك.", "مستلزمات منزل تضيف راحة وجمال."].map((line) => (
                <div key={line} className="flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-4 text-sm font-semibold text-slate-700 shadow-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-accent"><BadgeCheck className="h-4 w-4" /></span>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-page pb-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-l from-brand to-brand-ink px-6 py-14 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <p className="relative text-sm font-bold text-accent">انضم لعائلة Brooz</p>
          <h2 className="relative mt-2 text-3xl font-black sm:text-4xl">كن أول من يعرف</h2>
          <p className="relative mt-3 text-sm text-white/75">اشترك لتصلك العروض، الإصدارات الجديدة، والاختيارات المميزة.</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!email.trim()) return;
              showToast("شكراً لاشتراكك! سنرسل لك آخر الأخبار قريباً");
              setEmail("");
            }}
            className="relative mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="بريدك الإلكتروني"
              aria-label="البريد الإلكتروني للاشتراك"
              className="flex-1 rounded-full border-0 bg-white px-5 py-3.5 text-sm text-slate-800 outline-none ring-2 ring-transparent focus:ring-accent"
            />
            <button type="submit" className="btn-accent shrink-0">اشترك الآن</button>
          </form>
        </div>
      </section>
    </>
  );
}
