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
    u.searchParams.set("w", String(Math.min(width ? width * 2 : 700, 900)));
    u.searchParams.set("q", "65");
    u.searchParams.set("auto", "format");
    u.searchParams.set("fit", "crop");
    return u.toString();
  } catch { return src; }
}

export default function SafeImage({ src, alt, width, sizes, ...props }: Omit<ImageProps, "src"> & { src?: string | null }) {
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const trimmed = typeof src === "string" ? src.trim() : "";
  // next/image throws on a src that is neither an absolute URL nor a
  // root-relative path (e.g. a half-typed image URL in a form preview),
  // which crashed the whole page. Treat those as missing instead.
  const usable =
    /^(https?:\/\/|\/|data:image\/)/.test(trimmed) ? trimmed : null;
  const showPlaceholder = !usable || failedFor === usable;
  const finalSrc = showPlaceholder ? PLACEHOLDER_IMAGE : sized(usable as string, typeof width === "number" ? width : undefined);
  const optimizable = !showPlaceholder && OPTIMIZABLE.some((h) => finalSrc.includes(h));
  return (
    <Image {...props} width={width} sizes={sizes ?? (props.fill ? "(max-width: 768px) 100vw, 50vw" : undefined)}
      src={finalSrc} alt={alt} unoptimized={!optimizable}
      onError={() => { if (usable) setFailedFor(usable); }} />
  );
}
