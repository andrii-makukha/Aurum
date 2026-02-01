import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import crypto from "node:crypto";

type LimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // unix ms
};

function hasUpstashEnv() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return Boolean(url && token);
}

/**
 * Optional analytics (Upstash).
 * Set RATELIMIT_ANALYTICS=true in env if you want it.
 */
function analyticsEnabled() {
  return (process.env.RATELIMIT_ANALYTICS || "").toLowerCase() === "true";
}

// Lazy singletons (avoid init on build/import)
let redisSingleton: Redis | null = null;
let terminRatelimitSingleton: Ratelimit | null = null;
let terminDupRatelimitSingleton: Ratelimit | null = null;

function getRedis(): Redis | null {
  if (!hasUpstashEnv()) return null;
  if (redisSingleton) return redisSingleton;

  // IMPORTANT: no Redis.fromEnv() on module scope
  redisSingleton = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });

  return redisSingleton;
}

/**
 * Main limit: anti-spam by IP bucket
 * 10 requests / 1 hour
 */
export function getTerminRatelimit(): Ratelimit | null {
  const redis = getRedis();
  if (!redis) return null;
  if (terminRatelimitSingleton) return terminRatelimitSingleton;

  terminRatelimitSingleton = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 h"),
    analytics: analyticsEnabled(),
    prefix: "aurum:termin",
  });

  return terminRatelimitSingleton;
}

/**
 * Anti-duplicate: same payload fingerprint
 * 1 request / 2 minutes
 */
export function getTerminDupRatelimit(): Ratelimit | null {
  const redis = getRedis();
  if (!redis) return null;
  if (terminDupRatelimitSingleton) return terminDupRatelimitSingleton;

  terminDupRatelimitSingleton = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(1, "2 m"),
    analytics: analyticsEnabled(),
    prefix: "aurum:termin-dup",
  });

  return terminDupRatelimitSingleton;
}

/**
 * Safe wrapper:
 * - if Upstash env is missing (build/dev) => allow request (no-op)
 * - if configured => real limit
 */
export async function limitTermin(id: string): Promise<LimitResult> {
  const rl = getTerminRatelimit();
  if (!rl) return allowNoop();
  const r = await rl.limit(id);
  return normalizeResult(r);
}

/**
 * Safe wrapper for duplicate prevention:
 * - if Upstash env is missing (build/dev) => allow request (no-op)
 * - if configured => real limit
 */
export async function limitTerminDup(fingerprint: string): Promise<LimitResult> {
  const rl = getTerminDupRatelimit();
  if (!rl) return allowNoop();
  const r = await rl.limit(fingerprint);
  return normalizeResult(r);
}

function allowNoop(): LimitResult {
  return {
    success: true,
    limit: 0,
    remaining: 0,
    reset: Date.now(),
  };
}

function normalizeResult(r: any): LimitResult {
  // Upstash Ratelimit returns {success, limit, remaining, reset, ...}
  return {
    success: Boolean(r?.success),
    limit: Number(r?.limit ?? 0),
    remaining: Number(r?.remaining ?? 0),
    reset: typeof r?.reset === "number" ? r.reset : Date.now(),
  };
}

/**
 * Extract client IP behind proxies (Vercel / Cloudflare / CDNs).
 * Returns a stable string to avoid "unknown" collapsing all users into one bucket.
 */
export function getClientIp(req: Request): string {
  const candidates = [
    req.headers.get("x-vercel-forwarded-for"),
    req.headers.get("x-forwarded-for"),
    req.headers.get("true-client-ip"),
    req.headers.get("cf-connecting-ip"),
    req.headers.get("x-real-ip"),
  ];

  for (const h of candidates) {
    const ip = firstIp(h);
    const norm = normalizeIp(ip);
    if (norm) return norm;
  }

  // Fallback: hash UA + language (stable, privacy-friendly)
  const ua = (req.headers.get("user-agent") || "na").slice(0, 200);
  const lang = (req.headers.get("accept-language") || "na").slice(0, 80);

  const h = crypto
      .createHash("sha256")
      .update(`${ua}|${lang}`)
      .digest("hex")
      .slice(0, 16);

  return `unknown:${h}`;
}

function firstIp(headerValue: string | null): string | null {
  if (!headerValue) return null;

  // Header can be: "client, proxy1, proxy2"
  const first = headerValue.split(",")[0]?.trim();
  if (!first) return null;

  const lowered = first.toLowerCase();
  if (["unknown", "null", "undefined"].includes(lowered)) return null;

  return first;
}

function normalizeIp(ip: string | null): string | null {
  if (!ip) return null;

  let s = ip.trim();
  if (!s) return null;

  // Remove surrounding quotes sometimes seen in headers
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }

  // Handle bracketed IPv6: [2001:db8::1] or [2001:db8::1]:1234
  if (s.startsWith("[") && s.includes("]")) {
    const close = s.indexOf("]");
    const inside = s.slice(1, close);
    s = inside;
    // ignore :port after bracket
  } else {
    // Strip IPv4 port: 1.2.3.4:1234
    if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(s)) {
      s = s.split(":")[0];
    }
  }

  // Strip zone id: fe80::1%lo0
  const zoneIdx = s.indexOf("%");
  if (zoneIdx !== -1) s = s.slice(0, zoneIdx);

  // IPv4-mapped IPv6: ::ffff:1.2.3.4
  if (s.toLowerCase().startsWith("::ffff:")) {
    s = s.slice(7);
  }

  // Allow only reasonable chars for IPs (no "-")
  s = s.replace(/[^\da-fA-F:.]/g, "");
  if (!s) return null;

  // Basic validation
  if (s.includes(".")) {
    // IPv4
    const parts = s.split(".");
    if (parts.length !== 4) return null;
    for (const p of parts) {
      if (!/^\d{1,3}$/.test(p)) return null;
      const n = Number(p);
      if (!Number.isFinite(n) || n < 0 || n > 255) return null;
    }
    return s;
  }

  if (s.includes(":")) {
    // IPv6 (best-effort)
    if (s.length > 45) return null;
    // must not be just ":" or "::::"
    const compact = s.replace(/:/g, "");
    if (compact.length === 0) return null;
    return s.toLowerCase();
  }

  return null;
}