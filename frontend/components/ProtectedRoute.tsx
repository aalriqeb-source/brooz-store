"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Loading } from "@/components/Loading";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <Loading label="جارٍ التحقق من تسجيل الدخول..." />;
  return <>{children}</>;
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <Loading label="جارٍ التحقق من الصلاحيات..." />;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <EmptyState
          title="غير مصرح بالوصول"
          description="هذه الصفحة مخصصة لمدير المتجر فقط."
          actionLabel="العودة للمتجر"
          actionHref="/"
          icon={<ShieldAlert className="h-8 w-8" />}
        />
      </div>
    );
  }
  return <>{children}</>;
}
