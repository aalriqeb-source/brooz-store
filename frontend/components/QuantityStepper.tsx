"use client";

import { Minus, Plus } from "lucide-react";

export function QuantityStepper({
  value,
  max,
  onChange,
  disabled = false,
  size = "md",
}: {
  value: number;
  max: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const buttonSize = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1">
      <button
        type="button"
        aria-label="تقليل الكمية"
        disabled={disabled || value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        className={`${buttonSize} flex items-center justify-center rounded-full text-slate-600 transition hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-30`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className={`min-w-8 text-center text-sm font-bold text-slate-800 ${size === "sm" ? "px-1" : "px-2"}`} dir="ltr">
        {value}
      </span>
      <button
        type="button"
        aria-label="زيادة الكمية"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={`${buttonSize} flex items-center justify-center rounded-full text-slate-600 transition hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-30`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
