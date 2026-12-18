"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export const PLACEHOLDER_IMAGE = "/placeholder.svg";

const OPTIMIZABLE = ["images.unsplash.com", "i.ibb.co", "lh3.googleusercontent.com"];

/** Cap Unsplash payload: full-size originals were a major mobile lag source. */
function sized(src: string, width?: number): string {
  if (!src.includes("images.unsplash.com")) return src;
  try {
    const u = new URL(src);
    u.searchParams.set("w", String(Math.min(width ? width * 2 : 900, 1200)));
    u.searchParams.set("q", "70");
    u.searchParams.set("auto", "format");
    u.searchParams.set("fit", "crop");
    return u.toString();
  } catch { return src; }
}

export default function SafeImage({ src, alt, width, sizes, ...props }: Omit<ImageProps, "src"> & { src?: string | null }) {
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const usable = typeof src === "string" && src.trim().length > 0 ? src : null;
  const showPlaceholder = !usable || failedFor === usable;
  const finalSrc = showPlaceholder ? PLACEHOLDER_IMAGE : sized(usable as string, typeof width === "number" ? width : undefined);
  const optimizable = !showPlaceholder && OPTIMIZABLE.some((h) => finalSrc.includes(h));
  return (
    <Image {...props} width={width} sizes={sizes ?? (props.fill ? "(max-width: 768px) 100vw, 50vw" : undefined)}
      src={finalSrc} alt={alt} unoptimized={!optimizable}
      onError={() => { if (usable) setFailedFor(usable); }} />
  );
}
