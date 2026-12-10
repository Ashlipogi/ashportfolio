const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const TURNSTILE_ACTION = "contact_form";
export const PRODUCTION_HOSTNAME = "ash-portfolio-five.vercel.app";
export const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";
export const TURNSTILE_TEST_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";

type SiteverifyResponse = {
  success?: unknown;
  hostname?: unknown;
  action?: unknown;
};

export type TurnstileResult = "valid" | "invalid" | "hostname_mismatch" | "action_mismatch" | "unavailable";

export function isTurnstileTestSecret(secret: string): boolean {
  return secret === TURNSTILE_TEST_SECRET ||
    secret === "2x0000000000000000000000000000000AA" ||
    secret === "3x0000000000000000000000000000000AA";
}

export async function verifyTurnstileToken(
  token: string,
  secret: string,
  allowedHostnames: readonly string[],
  allowOfficialTestResponse = false,
): Promise<TurnstileResult> {
  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return "unavailable";

    const result = (await response.json()) as SiteverifyResponse;
    if (result.success !== true) return "invalid";

    // Cloudflare's documented testing secret returns hostname "example.com"
    // and omits action/cdata. Accept this response only for the exact official
    // always-pass test secret/token, and only when the caller is local dev.
    if (secret === TURNSTILE_TEST_SECRET && token === TURNSTILE_TEST_TOKEN && allowOfficialTestResponse) {
      return result.hostname === "example.com" && result.action === undefined ? "valid" : "invalid";
    }

    if (typeof result.hostname !== "string" || typeof result.action !== "string") {
      return "invalid";
    }

    const hostname = result.hostname.toLowerCase();
    const hostnameMatches = allowedHostnames.some((allowed) => allowed.toLowerCase() === hostname);
    if (!hostnameMatches) return "hostname_mismatch";
    return result.action === TURNSTILE_ACTION ? "valid" : "action_mismatch";
  } catch {
    return "unavailable";
  }
}
