type HeadersLike = { get(name: string): string | null };
type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();

export function ipFromHeaders(headers: HeadersLike) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}

/** Best-effort in-memory limiter; shared hosting workers do not share this map. */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export function pruneRateLimits(now = Date.now()) {
  for (const [key, bucket] of buckets) {
    if (bucket.reset <= now) buckets.delete(key);
  }
}
