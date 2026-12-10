const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const TURNSTILE_ACTION = "contact_form";
export const PRODUCTION_HOSTNAME = "ash-portfolio-five.vercel.app";

type SiteverifyResponse = {
  success?: unknown;
  hostname?: unknown;
  action?: unknown;
};

export type TurnstileResult = "valid" | "invalid" | "unavailable";

export async function verifyTurnstileToken(
  token: string,
  secret: string,
  allowedHostnames: readonly string[],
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
    if (result.success !== true || typeof result.hostname !== "string" || typeof result.action !== "string") {
      return "invalid";
    }

    const hostname = result.hostname.toLowerCase();
    const hostnameMatches = allowedHostnames.some((allowed) => allowed.toLowerCase() === hostname);
    return hostnameMatches && result.action === TURNSTILE_ACTION ? "valid" : "invalid";
  } catch {
    return "unavailable";
  }
}
