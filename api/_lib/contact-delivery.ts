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

export function contactSubmissionKey(submission: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const fingerprint = createHash("sha256").update(JSON.stringify(submission)).digest("hex");
  return `portfolio:contact-delivery:${fingerprint}`;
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
