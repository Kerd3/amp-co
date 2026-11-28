"use client";

import Image from "next/image";
import { useState } from "react";

type ProductImageProps = {
  /** null when the file is not in /public yet; shows the placeholder. */
  src: string | null;
  alt: string;
  /** Text shown on the placeholder, usually the product name. */
  label: string;
  sizes: string;
  /** Only for the above-the-fold hero image (Next 16 replaces `priority` with `preload`). */
  preload?: boolean;
  /**
   * "eager" for images that may be the largest element on screen when the page
   * opens, such as the first row of a grid. Ignored when `preload` is set.
   */
  loading?: "eager" | "lazy";
  className?: string;
};

/**
 * Fills its positioned parent (give the parent `relative` and an aspect
 * ratio so nothing shifts while loading). Falls back to a neutral
 * placeholder with the product name when the image is missing or fails.
 */
export function ProductImage({
  src,
  alt,
  label,
  sizes,
  preload = false,
  loading,
  className = "",
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        // An empty alt marks the image as decorative, so the placeholder is hidden too.
        {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface p-4 text-center text-muted-foreground"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-8 opacity-60"
        >
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" />
        </svg>
        <span aria-hidden="true" className="line-clamp-2 text-sm font-medium">
          {label}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      // Next does not allow loading together with preload.
      loading={preload ? undefined : loading}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
