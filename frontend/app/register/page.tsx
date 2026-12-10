"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { errorMessage } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function setField(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("الاسم يجب أن يكون حرفين على الأقل");
      return;
    }
    if (form.password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }
    if (form.password !== form.confirm) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }
    setBusy(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      showToast("تم إنشاء حسابك بنجاح، أهلاً بك!");
      router.replace("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 py-3 pr-10 pl-4 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <div className="container-page flex justify-center py-12 sm:py-20">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black text-brand-ink">إنشاء حساب جديد</h1>
          <p className="mt-2 text-sm text-slate-500">انضم إلى بروز واستمتع بتجربة تسوّق أسهل.</p>
        </div>
        <form onSubmit={submit} className="card-surface space-y-5 p-6 sm:p-8">
          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600" role="alert">
              {error}
            </div>
          )}
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">الاسم الكامل</span>
            <div className="relative">
              <UserRound className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input required value={form.name} onChange={(event) => setField("name", event.target.value)} placeholder="اسمك" className={inputClass} />
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">البريد الإلكتروني</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="email" required dir="ltr" value={form.email} onChange={(event) => setField("email", event.target.value)} placeholder="you@example.com" className={`${inputClass} text-left`} />
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">كلمة المرور (8 أحرف على الأقل)</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type={showPassword ? "text" : "password"} required dir="ltr" value={form.password} onChange={(event) => setField("password", event.target.value)} placeholder="••••••••" className={`${inputClass} pl-10 text-left`} />
              <button type="button" onClick={() => setShowPassword((show) => !show)} aria-label="إظهار/إخفاء كلمة المرور" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">تأكيد كلمة المرور</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type={showPassword ? "text" : "password"} required dir="ltr" value={form.confirm} onChange={(event) => setField("confirm", event.target.value)} placeholder="••••••••" className={`${inputClass} text-left`} />
            </div>
          </label>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب"}
          </button>
          <p className="text-center text-sm text-slate-500">
            لديك حساب بالفعل؟ <Link href="/login" className="font-bold text-brand hover:underline">سجّل الدخول</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
