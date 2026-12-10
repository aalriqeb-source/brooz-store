export function Price({
  value,
  className = "",
  oldValue,
}: {
  value: number | string;
  className?: string;
  oldValue?: number | string;
}) {
  const formatted = (Number(value) || 0).toFixed(2);
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      {oldValue !== undefined && (
        <span className="text-sm font-normal text-slate-400 line-through" dir="ltr">
          {Number(oldValue).toFixed(2)} ₪
        </span>
      )}
      <span className="font-extrabold" dir="ltr">
        {formatted} ₪
      </span>
    </span>
  );
}
