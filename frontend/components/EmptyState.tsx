import Link from "next/link";
import { PackageOpen } from "lucide-react";

export function EmptyState({
  title = "لا توجد نتائج",
  description = "لم نعثر على ما تبحث عنه. جرّب تعديل الفلاتر أو العودة لاحقاً.",
  actionLabel,
  actionHref = "/products",
  icon,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
        {icon ?? <PackageOpen className="h-8 w-8" />}
      </div>
      <h3 className="text-xl font-bold text-slate-800">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p>
      {actionLabel && (
        <Link
          href={actionHref}
          className="mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand-ink"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
