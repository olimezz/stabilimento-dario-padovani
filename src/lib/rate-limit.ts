import { NextRequest } from "next/server";

interface BucketEntry {
  timestamps: number[];
}

const store = new Map<string, BucketEntry>();

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    return xff.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - params.windowMs;
  const entry = store.get(params.key) ?? { timestamps: [] };

  // Prune expired hits
  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= params.limit) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + params.windowMs - now) / 1000)
    );
    store.set(params.key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  store.set(params.key, { timestamps: recent });

  // Periodic cleanup to keep memory bounded
  if (store.size > 1000) {
    for (const [k, v] of store.entries()) {
      if (v.timestamps.every((t) => t <= windowStart)) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: params.limit - recent.length,
    retryAfterSeconds: 0,
  };
}
