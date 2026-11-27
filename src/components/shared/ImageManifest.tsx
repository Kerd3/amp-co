"use client";

import { createContext, useContext, type ReactNode } from "react";
import { manifestKey, type ImageManifest } from "@/lib/image-manifest";

const ImageManifestContext = createContext<ImageManifest>({});

/**
 * Lets client components (cart, mini cart) know which product images exist
 * in /public, which only the server can check. Missing ones show a placeholder
 * instead of a failed request.
 */
export function ImageManifestProvider({
  manifest,
  children,
}: {
  manifest: ImageManifest;
  children: ReactNode;
}) {
  return <ImageManifestContext.Provider value={manifest}>{children}</ImageManifestContext.Provider>;
}

export function useProductImage(productId: string, color: string): string | null {
  return useContext(ImageManifestContext)[manifestKey(productId, color)] ?? null;
}
