import { createHash } from "node:crypto";

export type ContactDeliveryState =
  | "notification_attempted"
  | "notification_sent"
  | "notification_failed"
  | "acknowledgement_attempted"
  | "complete";

type MemoryRecord = { state: ContactDeliveryState; expiresAt: number };

const memoryStore = new Map<string, MemoryRecord>();
const STATE_TTL_SECONDS = 86_400;
const MAX_MEMORY_KEYS = 5_000;
const memoryTurnstileTokens = new Map<string, number>();
const memoryDailyCounts = new Map<string, number>();

function storagePrefix(): string {
  return process.env.VERCEL_ENV === "production" ? "portfolio:production" : "portfolio:development";
}

export function contactSubmissionKey(submission: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const fingerprint = createHash("sha256").update(JSON.stringify(submission)).digest("hex");
  return `${storagePrefix()}:contact-delivery:${fingerprint}`;
}

async function redisCommand(command: unknown[]): Promise<unknown> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Shared delivery store is not configured");

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(3_000),
  });
  if (!response.ok) throw new Error("Shared delivery store is unavailable");

  const result = (await response.json()) as { result?: unknown; error?: string };
  if (result.error) throw new Error("Shared delivery store returned an error");
  return result.result ?? null;
}

function shouldUseMemoryStore(): boolean {
  return !process.env.UPSTASH_REDIS_REST_URL && !process.env.UPSTASH_REDIS_REST_TOKEN && !process.env.VERCEL;
}

export async function claimTurnstileToken(token: string): Promise<boolean> {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  if (shouldUseMemoryStore()) {
    const now = Date.now();
    const expiry = memoryTurnstileTokens.get(tokenHash);
    if (expiry && expiry > now) return false;
    if (memoryTurnstileTokens.size >= MAX_MEMORY_KEYS) {
      for (const [storedHash, storedExpiry] of memoryTurnstileTokens) {
        if (storedExpiry <= now) memoryTurnstileTokens.delete(storedHash);
      }
      if (memoryTurnstileTokens.size >= MAX_MEMORY_KEYS) {
        const oldestHash = memoryTurnstileTokens.keys().next().value;
        if (oldestHash) memoryTurnstileTokens.delete(oldestHash);
      }
    }
    memoryTurnstileTokens.set(tokenHash, now + 300_000);
    return true;
  }

  const result = await redisCommand([
    "SET",
    `${storagePrefix()}:turnstile:${tokenHash}`,
    "used",
    "EX",
    "300",
    "NX",
  ]);
  return result === "OK";
}

export type DailySubmissionReservation = { key: string };

export async function reserveDailySubmission(limit: number): Promise<DailySubmissionReservation | null> {
  const now = new Date();
  const dateKey = `${storagePrefix()}:contact-daily:${now.toISOString().slice(0, 10)}`;
  const nextUtcDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const ttlSeconds = Math.max(1, Math.ceil((nextUtcDay - now.getTime()) / 1_000));

  if (shouldUseMemoryStore()) {
    const count = memoryDailyCounts.get(dateKey) ?? 0;
    if (count >= limit) return null;
    memoryDailyCounts.set(dateKey, count + 1);
    return { key: dateKey };
  }

  const script = "local current=tonumber(redis.call('GET',KEYS[1]) or '0'); local limit=tonumber(ARGV[1]); if current>=limit then return 0 end; local count=redis.call('INCR',KEYS[1]); if count==1 then redis.call('EXPIRE',KEYS[1],ARGV[2]) end; return count";
  const result = await redisCommand(["EVAL", script, "1", dateKey, String(limit), String(ttlSeconds)]);
  if (result === 0) return null;
  if (typeof result !== "number" || result < 1) throw new Error("Invalid daily submission counter response");
  return { key: dateKey };
}

export async function releaseDailySubmission(reservation: DailySubmissionReservation): Promise<void> {
  if (shouldUseMemoryStore()) {
    const count = memoryDailyCounts.get(reservation.key) ?? 0;
    if (count <= 1) memoryDailyCounts.delete(reservation.key);
    else memoryDailyCounts.set(reservation.key, count - 1);
    return;
  }

  const script = "local current=tonumber(redis.call('GET',KEYS[1]) or '0'); if current>0 then return redis.call('DECR',KEYS[1]) end; return 0";
  await redisCommand(["EVAL", script, "1", reservation.key]);
}

function readMemoryState(key: string): ContactDeliveryState | null {
  const current = memoryStore.get(key);
  if (!current || current.expiresAt <= Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return current.state;
}

function writeMemoryState(key: string, state: ContactDeliveryState): void {
  if (memoryStore.size >= MAX_MEMORY_KEYS && !memoryStore.has(key)) {
    const now = Date.now();
    for (const [storedKey, record] of memoryStore) {
      if (record.expiresAt <= now) memoryStore.delete(storedKey);
    }
    if (memoryStore.size >= MAX_MEMORY_KEYS) {
      const oldestKey = memoryStore.keys().next().value;
      if (oldestKey) memoryStore.delete(oldestKey);
    }
  }
  memoryStore.set(key, { state, expiresAt: Date.now() + STATE_TTL_SECONDS * 1_000 });
}

export async function getContactDeliveryState(key: string): Promise<ContactDeliveryState | null> {
  if (shouldUseMemoryStore()) return readMemoryState(key);
  const value = await redisCommand(["GET", key]);
  if (value === null) return null;
  if (
    value === "notification_attempted" || value === "notification_sent" ||
    value === "notification_failed" || value === "acknowledgement_attempted" ||
    value === "complete"
  ) return value;
  throw new Error("Invalid contact delivery state");
}

export async function claimContactDelivery(key: string): Promise<boolean> {
  if (shouldUseMemoryStore()) {
    if (readMemoryState(key)) return false;
    writeMemoryState(key, "notification_attempted");
    return true;
  }
  const result = await redisCommand(["SET", key, "notification_attempted", "EX", String(STATE_TTL_SECONDS), "NX"]);
  return result === "OK";
}

export async function transitionContactDelivery(
  key: string,
  expected: ContactDeliveryState,
  next: ContactDeliveryState,
): Promise<boolean> {
  if (shouldUseMemoryStore()) {
    if (readMemoryState(key) !== expected) return false;
    writeMemoryState(key, next);
    return true;
  }

  const script = "if redis.call('GET',KEYS[1])==ARGV[1] then redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]); return 1 end; return 0";
  const result = await redisCommand(["EVAL", script, "1", key, expected, next, String(STATE_TTL_SECONDS)]);
  return result === 1;
}
