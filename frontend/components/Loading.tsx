export function Loading({ label = "جارٍ التحميل..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
      <span className="text-sm font-semibold">{label}</span>
    </div>
  );
}
