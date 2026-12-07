import { Star } from "lucide-react";

export function Rating({ value, count, className = "" }: { value: number | string; count?: number; className?: string }) {
  const average = Number(value) || 0;
  const rounded = Math.round(average);
  return (
    <div className={`flex items-center gap-1.5 ${className}`} aria-label={`التقييم ${average.toFixed(1)} من 5`}>
      <div className="flex items-center gap-0.5" dir="ltr">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3.5 w-3.5 ${star <= rounded ? "fill-accent text-accent" : "text-slate-300"}`}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-slate-500" dir="ltr">
        {average.toFixed(1)}
      </span>
      {count !== undefined && <span className="text-xs text-slate-400">({count})</span>}
    </div>
  );
}
