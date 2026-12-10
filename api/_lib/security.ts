import { createHash } from "node:crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";

type RateLimitRule = { limit: number; windowSeconds: number };
type MemoryEntry = { count: number; expiresAt: number };

const memoryStore = new Map<string, MemoryEntry>();
const MAX_MEMORY_KEYS = 5_000;

function clientAddress(req: VercelRequest): string {
  const trustedForwarded = req.headers["x-vercel-forwarded-for"];
  const forwarded = req.headers["x-forwarded-for"];
  const value = trustedForwarded ?? forwarded ?? req.headers["x-real-ip"] ?? "unknown";
  return (Array.isArray(value) ? value[0] : value).split(",")[0].trim() || "unknown";
}

function keyFor(req: VercelRequest, namespace: string): string {
  const addressHash = createHash("sha256").update(clientAddress(req)).digest("hex");
  const environment = process.env.VERCEL_ENV === "production" ? "production" : "development";
  return `portfolio:${environment}:${namespace}:${addressHash}`;
}

async function consumeDistributedLimit(key: string, rule: RateLimitRule): Promise<number | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const script = "local count=redis.call('INCR',KEYS[1]); if count==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return count";
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["EVAL", script, "1", key, String(rule.windowSeconds)]),
    signal: AbortSignal.timeout(3_000),
  });
  if (!response.ok) throw new Error("Rate limit service unavailable");

  const result = (await response.json()) as { result?: number; error?: string };
  if (result.error || typeof result.result !== "number") {
    throw new Error("Rate limit service returned an invalid response");
  }
  return result.result;
}

function consumeMemoryLimit(key: string, rule: RateLimitRule): number {
  const now = Date.now();
  const current = memoryStore.get(key);
  if (!current || current.expiresAt <= now) {
    if (memoryStore.size >= MAX_MEMORY_KEYS) {
      for (const [storedKey, entry] of memoryStore) {
        if (entry.expiresAt <= now) memoryStore.delete(storedKey);
      }
      if (memoryStore.size >= MAX_MEMORY_KEYS) {
        const oldestKey = memoryStore.keys().next().value;
        if (oldestKey) memoryStore.delete(oldestKey);
      }
    }
    memoryStore.set(key, { count: 1, expiresAt: now + rule.windowSeconds * 1_000 });
    return 1;
  }

  current.count += 1;
  return current.count;
}

export async function enforceRateLimit(
  req: VercelRequest,
  res: VercelResponse,
  namespace: string,
  rule: RateLimitRule,
): Promise<boolean> {
  const key = keyFor(req, namespace);
  let count: number;
  try {
    const distributedCount = await consumeDistributedLimit(key, rule);
    if (distributedCount === null && process.env.VERCEL === "1") {
      res.status(503).json({ error: "service_unavailable" });
      return false;
    }
    count = distributedCount ?? consumeMemoryLimit(key, rule);
  } catch {
    res.status(503).json({ error: "service_unavailable" });
    return false;
  }

  if (count > rule.limit) {
    res.setHeader("Retry-After", String(rule.windowSeconds));
    res.status(429).json({ error: "rate_limited" });
    return false;
  }
  return true;
}

export function parseJsonBody(req: VercelRequest, maxBytes: number): Record<string, unknown> | null {
  const contentType = req.headers["content-type"];
  if (typeof contentType !== "string" || !contentType.toLowerCase().includes("application/json")) {
    return null;
  }
  const declaredLength = Number(req.headers["content-length"]);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) return null;
  const body: unknown = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  let serialized: string;
  try {
    serialized = JSON.stringify(body);
  } catch {
    return null;
  }
  if (new TextEncoder().encode(serialized).byteLength > maxBytes) return null;
  return body as Record<string, unknown>;
}

export function respondMethodNotAllowed(res: VercelResponse): void {
  res.setHeader("Allow", "POST");
  res.status(405).json({ error: "method_not_allowed" });
}
