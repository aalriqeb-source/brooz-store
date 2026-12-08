"use client";

import { useEffect, useState } from "react";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  emoji?: string;
};

export function ProductImage({ src, alt, className = "", emoji = "🛍️" }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-brand/15 via-amber-100 to-brand/25 ${className}`}
        aria-label={alt}
      >
        <span className="text-5xl drop-shadow-sm">{emoji}</span>
      </div>
    );
  }

  return (
    // Catalog images come from the API; a gradient placeholder handles broken URLs.
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
