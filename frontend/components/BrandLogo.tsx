import Link from "next/link";

type BrandLogoProps = {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
};

const sizes = {
  sm: { mark: "h-9 w-9", text: "text-xl", sub: "text-[9px]" },
  md: { mark: "h-11 w-11", text: "text-2xl", sub: "text-[10px]" },
  lg: { mark: "h-14 w-14", text: "text-4xl", sub: "text-xs" },
};

export function BrandMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brooz-g1" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B7C85" />
          <stop offset="1" stopColor="#074E54" />
        </linearGradient>
        <linearGradient id="brooz-g2" x1="20" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F6B54A" />
          <stop offset="1" stopColor="#EF9B0F" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#brooz-g1)" />
      <path d="M20 18.5C20 17.1193 21.1193 16 22.5 16H34.5C40.8513 16 46 21.1487 46 27.5C46 30.6073 44.7681 33.4319 42.7575 35.5C45.3333 37.4286 47 40.52 47 44C47 49.5228 42.5228 54 37 54H22.5C21.1193 54 20 52.8807 20 51.5V18.5Z" fill="white" fillOpacity="0.96"/>
      <path d="M26 21.5H34C37.3137 21.5 40 24.1863 40 27.5C40 30.8137 37.3137 33.5 34 33.5H26V21.5Z" fill="url(#brooz-g1)" />
      <path d="M26 38.5H36.5C39.5376 38.5 42 40.9624 42 44C42 47.0376 39.5376 49.5 36.5 49.5H26V38.5Z" fill="url(#brooz-g2)" />
      <circle cx="45.5" cy="18.5" r="4.5" fill="#F6B54A" />
    </svg>
  );
}

export function BrandLogo({ className = "", showText = true, size = "md", tone = "dark" }: BrandLogoProps) {
  const s = sizes[size];
  const textColor = tone === "light" ? "text-white" : "text-brand-ink";
  const subColor = tone === "light" ? "text-white/65" : "text-slate-500";
  return (
    <Link href="/" aria-label="Brooz - الصفحة الرئيسية" className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark className={`${s.mark} shrink-0 shadow-lg shadow-brand/20`} />
      {showText && (
        <span className="flex flex-col leading-none">
          <span dir="ltr" className={`${s.text} font-black tracking-tight ${textColor}`}>
            brooz<span className="text-accent">.</span>
          </span>
          <span className={`${s.sub} mt-1 font-bold tracking-[0.22em] ${subColor}`}>MODERN STORE</span>
        </span>
      )}
    </Link>
  );
}
