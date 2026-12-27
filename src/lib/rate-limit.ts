import { NextResponse } from "next/server";

type Bucket = {
  count: number;
  resetAt: number;
};

const globalStore = globalThis as unknown as {
  __pgRateLimitBuckets?: Map<string, Bucket>;
};

const buckets: Map<string, Bucket> =
  globalStore.__pgRateLimitBuckets ?? new Map<string, Bucket>();

if (!globalStore.__pgRateLimitBuckets) {
  globalStore.__pgRateLimitBuckets = buckets;
}

function cleanupExpired(now: number) {
  if (buckets.size < 500) return;
  for (const [k, b] of buckets.entries()) {
    if (b.resetAt <= now) {
      buckets.delete(k);
    }
  }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  cleanupExpired(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function rateLimitResponse(retryAfterSec: number, message?: string) {
  return NextResponse.json(
    {
      error:
        message ||
        `Terlalu banyak percobaan. Silakan coba lagi dalam ${retryAfterSec} detik.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
      },
    }
  );
}
