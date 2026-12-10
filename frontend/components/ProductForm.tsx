"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Save, Trash2 } from "lucide-react";
import { Loading } from "@/components/Loading";
import { ProductImage } from "@/components/ProductImage";
import { useToast } from "@/context/ToastContext";
import { api, errorMessage } from "@/lib/api";
import type { Category, ProductInput } from "@/lib/types";

const emptyForm: ProductInput = {
  name: "",
  description: "",
  price: 0,
  categoryId: 0,
  image: "",
  images: [],
  featured: false,
  variants: [{ size: "M", stock: 0 }],
};

export function ProductForm({ id }: { id?: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState<ProductInput>({ ...emptyForm });
  const [imagesText, setImagesText] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.categories.list(), id ? api.products.get(id) : Promise.resolve(null)])
      .then(([categoryData, productData]) => {
        if (!active) return;
        setCategories(categoryData.categories);
        if (productData) {
          const product = productData.product;
          setForm({
            name: product.name,
            description: product.description,
            price: Number(product.price),
            categoryId: product.category?.id ?? categoryData.categories[0]?.id ?? 0,
            image: product.image ?? "",
            images: product.images ?? [],
            featured: product.featured,
            variants: product.variants?.length
              ? product.variants.map((variant) => ({ size: variant.size, stock: variant.stock }))
              : [{ size: "M", stock: 0 }],
          });
          setImagesText((product.images ?? []).join("\n"));
        } else if (categoryData.categories.length > 0) {
          setForm((current) => ({ ...current, categoryId: categoryData.categories[0].id }));
        }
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

  function setField<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setVariant(index: number, key: "size" | "stock", value: string | number) {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) => (i === index ? { ...variant, [key]: value } : variant)),
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.name.trim() || form.price <= 0 || !form.categoryId || form.variants.length === 0) {
      setError("يرجى إدخال الاسم والسعر والقسم ومقاس واحد على الأقل.");
      return;
    }
    if (form.variants.some((variant) => !variant.size.trim() || variant.stock < 0)) {
      setError("تأكد من إدخال مقاس وكمية صحيحة لكل متغير.");
      return;
    }
    setSaving(true);
    try {
      const payload: ProductInput = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        images: imagesText.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean),
        variants: form.variants.map((variant) => ({ size: variant.size.trim(), stock: Number(variant.stock) })),
      };
      if (id) await api.products.update(id, payload);
      else await api.products.create(payload);
      showToast(id ? "تم حفظ التعديلات بنجاح" : "تمت إضافة المنتج بنجاح");
      router.push("/admin");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="جارٍ تحميل بيانات المنتج..." />;

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="mb-3 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
            <ArrowRight className="h-3.5 w-3.5" /> العودة للوحة التحكم
          </Link>
          <h1 className="text-3xl font-black text-brand-ink sm:text-4xl">{id ? "تعديل المنتج" : "إضافة منتج جديد"}</h1>
        </div>
      </div>

      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600" role="alert">{error}</div>}

          <section className="card-surface space-y-5 p-6">
            <h2 className="text-lg font-black text-brand-ink">معلومات المنتج</h2>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-600">اسم المنتج *</span>
              <input required value={form.name} onChange={(event) => setField("name", event.target.value)} className={inputClass} placeholder="مثال: قميص قطني رجالي" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-600">الوصف</span>
              <textarea rows={4} value={form.description} onChange={(event) => setField("description", event.target.value)} className={inputClass} placeholder="اكتب وصفاً مختصراً للمنتج..." />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">السعر (₪) *</span>
                <input required type="number" min={0} step="0.01" value={form.price} onChange={(event) => setField("price", Number(event.target.value))} className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">القسم *</span>
                <select value={form.categoryId} onChange={(event) => setField("categoryId", Number(event.target.value))} className={inputClass}>
                  {categories.length === 0 && <option value={0}>لا توجد أقسام</option>}
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <input type="checkbox" checked={form.featured} onChange={(event) => setField("featured", event.target.checked)} className="h-4 w-4 accent-teal-700" />
              منتج مميز في الصفحة الرئيسية
            </label>
          </section>

          <section className="card-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black text-brand-ink">المقاسات والمخزون</h2>
              <button
                type="button"
                onClick={() => setField("variants", [...form.variants, { size: "", stock: 0 }])}
                className="flex items-center gap-1 text-xs font-bold text-brand hover:underline"
              >
                <Plus className="h-4 w-4" /> إضافة مقاس
              </button>
            </div>
            <div className="space-y-3">
              {form.variants.map((variant, index) => (
                <div key={index} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream p-3">
                  <input
                    value={variant.size}
                    onChange={(event) => setVariant(index, "size", event.target.value)}
                    placeholder="المقاس (مثال: L)"
                    className={`${inputClass} max-w-40 bg-white`}
                  />
                  <input
                    type="number"
                    min={0}
                    value={variant.stock}
                    onChange={(event) => setVariant(index, "stock", Number(event.target.value))}
                    placeholder="الكمية المتوفرة"
                    className={`${inputClass} max-w-40 bg-white`}
                  />
                  <button
                    type="button"
                    onClick={() => setField("variants", form.variants.filter((_, i) => i !== index))}
                    disabled={form.variants.length === 1}
                    aria-label="حذف المقاس"
                    className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-slate-400">ضع الكمية 0 لمقاس غير متوفر — سيظهر كـ &quot;نفد المخزون&quot; للعملاء.</p>
          </section>
        </div>

        <aside className="h-fit space-y-6 lg:sticky lg:top-28">
          <section className="card-surface space-y-4 p-6">
            <h2 className="text-lg font-black text-brand-ink">الصور</h2>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-600">رابط الصورة الرئيسية</span>
              <input dir="ltr" value={form.image} onChange={(event) => setField("image", event.target.value)} placeholder="https://..." className={`${inputClass} text-left`} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-600">صور إضافية (رابط في كل سطر)</span>
              <textarea dir="ltr" rows={3} value={imagesText} onChange={(event) => setImagesText(event.target.value)} placeholder="https://..." className={`${inputClass} text-left`} />
            </label>
            <div className="overflow-hidden rounded-2xl border border-slate-100">
              <ProductImage src={form.image} alt="معاينة المنتج" className="aspect-square w-full" emoji="📦" />
            </div>
          </section>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            <Save className="h-4 w-4" /> {saving ? "جارٍ الحفظ..." : id ? "حفظ التعديلات" : "إضافة المنتج"}
          </button>
        </aside>
      </form>
    </div>
  );
}
