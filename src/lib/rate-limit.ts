/**
 * Small fixed-window rate limiter kept in server memory.
 *
 * Best effort only: each server instance counts on its own and counts reset
 * when an instance restarts, so it slows down a single script hammering the
 * order endpoint but cannot stop a distributed attack. For production, add a
 * rate limit rule in the Vercel Firewall as the authoritative layer
 * (see README, "Production checklist").
 */
export type RateLimiter = {
  /** Records one attempt for `key` and returns false when the limit is exceeded. */
  allow(key: string, now?: number): boolean;
};

export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 10_000,
}: {
  limit: number;
  windowMs: number;
  /** Caps memory: the oldest entries are dropped beyond this many keys. */
  maxKeys?: number;
}): RateLimiter {
  const hits = new Map<string, { count: number; windowStart: number }>();

  return {
    allow(key, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || now - entry.windowStart >= windowMs) {
        hits.delete(key);
        hits.set(key, { count: 1, windowStart: now });
        if (hits.size > maxKeys) {
          const oldest = hits.keys().next().value;
          if (oldest !== undefined) hits.delete(oldest);
        }
        return true;
      }
      entry.count += 1;
      return entry.count <= limit;
    },
  };
}

/** The client address from proxy headers (Vercel sets x-forwarded-for). */
export function clientAddress(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}
