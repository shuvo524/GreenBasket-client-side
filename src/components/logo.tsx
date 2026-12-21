import { useId } from "react";

/**
 * GreenBasket mark — a gold leaf rising from a cream basket inside a deep
 * emerald squircle. Bold shapes only, so it stays readable at favicon size.
 * The same artwork ships as src/app/icon.svg and src/app/apple-icon.png.
 */
export function LogoMark({ className = "h-11 w-11" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const emeraldId = `gb-emerald-${uid}`;
  const goldId = `gb-gold-${uid}`;

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={emeraldId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#124e38" />
          <stop offset="55%" stopColor="#0b3d2e" />
          <stop offset="100%" stopColor="#06231b" />
        </linearGradient>
        <linearGradient id={goldId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e3b341" />
          <stop offset="100%" stopColor="#c9a227" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="62" height="62" rx="17" fill={`url(#${emeraldId})`} />
      <rect
        x="4.5"
        y="4.5"
        width="55"
        height="55"
        rx="14"
        fill="none"
        stroke="#c9a227"
        strokeOpacity="0.35"
        strokeWidth="1.4"
      />
      {/* Gold leaf */}
      <path
        d="M32 7c7.5 4 10 11.5 6.5 18-2.7 5-10.3 5-13 0C22 18.5 24.5 11 32 7Z"
        fill={`url(#${goldId})`}
      />
      <path d="M32 12.5v14" stroke="#06231b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Basket rim */}
      <rect x="13" y="31" width="38" height="6.5" rx="3.25" fill="#faf6ee" />
      {/* Basket body */}
      <path
        d="M16 40.5h32l-3.4 14q-.4 2.5-3.1 2.5h-19q-2.7 0-3.1-2.5L16 40.5Z"
        fill="#faf6ee"
      />
      <path
        d="M26 43.5v10M32 43.5v10M38 43.5v10"
        stroke="#0b3d2e"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Logo({
  variant = "dark",
  showWordmark = true,
  showTagline = false,
  markClassName = "h-11 w-11",
  className = "",
}: {
  /** dark = for ivory backgrounds, light = for deep emerald backgrounds */
  variant?: "dark" | "light";
  showWordmark?: boolean;
  showTagline?: boolean;
  markClassName?: string;
  className?: string;
}) {
  const light = variant === "light";
  return (
    <span className={`inline-flex items-center gap-1.5 min-[420px]:gap-2.5 ${className}`}>
      <LogoMark className={`${markClassName} shrink-0 drop-shadow-[0_10px_20px_rgba(6,35,27,0.35)]`} />
      {showWordmark && (
        <span className="leading-none">
          <span
            className={`font-display block text-[0.98rem] min-[420px]:text-[1.45rem] font-semibold tracking-tight ${
              light ? "text-cream" : "text-[#f2f5dc]"
            }`}
          >
            Green
            <span className={`italic ${light ? "text-gold-light" : "text-gold-deep"}`}>Basket</span>
          </span>
          {showTagline && (
            <span
              className={`mt-1 hidden text-[9px] min-[420px]:block font-bold tracking-[0.3em] uppercase ${
                light ? "text-cream/60" : "text-[#cfe3b8]"
              }`}
            >
              Fresh · Local · Fast
            </span>
          )}
        </span>
      )}
    </span>
  );
}
