"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { errorMessage } from "@/lib/api";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { login, user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && user) router.replace(next);
  }, [authLoading, user, next, router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login({ email: email.trim(), password });
      showToast("أهلاً بك في بروز!");
      router.replace(next);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-page flex justify-center py-12 sm:py-20">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black text-brand-ink">مرحباً بعودتك</h1>
          <p className="mt-2 text-sm text-slate-500">سجّل الدخول لتتابع تسوّقك وتطلباتك.</p>
        </div>
        <form onSubmit={submit} className="card-surface space-y-5 p-6 sm:p-8">
          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600" role="alert">
              {error}
            </div>
          )}
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">البريد الإلكتروني</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 py-3 pr-10 pl-4 text-left text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">كلمة المرور</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 py-3 pr-10 pl-10 text-left text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
          </button>
          <p className="text-center text-sm text-slate-500">
            ليس لديك حساب؟ <Link href="/register" className="font-bold text-brand hover:underline">أنشئ حساباً جديداً</Link>
          </p>
        </form>
        <div className="mt-4 rounded-2xl border border-dashed border-brand/30 bg-brand/5 p-4 text-center text-xs text-slate-600">
          حساب المدير التجريبي: <span dir="ltr" className="font-bold text-brand">admin@brooz.store / Admin12345</span>
        </div>
      </div>
    </div>
  );
}
