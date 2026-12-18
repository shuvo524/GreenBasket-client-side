"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export const PLACEHOLDER_IMAGE = "/placeholder.svg";

/**
 * next/image for user-supplied URLs (products, avatars, stores, categories).
 * Always unoptimized so an unknown host can never crash the optimizer, and
 * swaps to a local placeholder if the URL is empty or fails to load.
 */
export default function SafeImage({
  src,
  alt,
  ...props
}: Omit<ImageProps, "src"> & { src?: string | null }) {
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const usable = typeof src === "string" && src.trim().length > 0 ? src : null;
  const showPlaceholder = !usable || failedFor === usable;
  return (
    <Image
      {...props}
      src={showPlaceholder ? PLACEHOLDER_IMAGE : (usable as string)}
      alt={alt}
      unoptimized
      onError={() => {
        if (usable) setFailedFor(usable);
      }}
    />
  );
}
