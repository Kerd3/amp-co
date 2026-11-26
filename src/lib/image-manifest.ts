/** Shared by the server (which builds the manifest) and client components (which read it). No Node imports. */
export type ImageManifest = Record<string, string | null>;

export const manifestKey = (productId: string, color: string) => `${productId}:${color}`;
