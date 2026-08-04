import { useState } from "react";
import { resolveImageUrl } from "../../lib/api";

function initialsOf(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "?";
}

const COLORS = [
  "from-brand to-brand-accent",
  "from-sky-400 to-blue-600",
  "from-emerald-400 to-teal-600",
  "from-amber-400 to-orange-600",
  "from-violet-400 to-purple-600",
  "from-rose-400 to-pink-600",
];

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = s.charCodeAt(i) + ((h << 5) - h);
  return Math.abs(h);
}

export function ImageOrFallback({
  src,
  name,
  alt = "",
  className = "",
  fallbackClassName = "",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (src && failedSrc !== src) {
    return (
      <img
        src={resolveImageUrl(src)}
        alt={alt}
        className={className}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  const idx = hashStr(name || "") % COLORS.length;
  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br ${COLORS[idx]} text-white font-bold ${fallbackClassName || className}`}
    >
      {initialsOf(name)}
    </div>
  );
}

export function DoctorAvatar({ name, imageUrl, size = "md", className = "" }) {
  const sizeClass =
    {
      xs: "size-7 text-[10px]",
      sm: "size-9 text-xs",
      md: "size-12 text-sm",
      lg: "size-16 text-lg",
      xl: "size-24 text-2xl",
      "2xl": "size-full text-3xl",
    }[size] || "size-12 text-sm";

  return (
    <div className={`shrink-0 rounded-full ${sizeClass} ${className}`}>
      <ImageOrFallback
        src={imageUrl}
        name={name}
        className="size-full rounded-full object-cover"
        fallbackClassName="size-full rounded-full"
      />
    </div>
  );
}
