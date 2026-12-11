import type { VercelRequest, VercelResponse } from "@vercel/node";
import { enforceRateLimit } from "./_lib/security.js";
import {
  getSpotifyAvailability,
  getSpotifyWidgetData,
  SpotifyApiError,
  type SpotifyAvailabilityReason,
} from "./_lib/spotify.js";

const SUCCESS_CACHE_CONTROL = "public, max-age=0, s-maxage=30";
const AVAILABILITY_CACHE_CONTROL = "public, max-age=0, s-maxage=60";
const FALLBACK_CACHE_CONTROL = "public, max-age=0, s-maxage=15";

function setAvailabilityCache(res: VercelResponse, reason: SpotifyAvailabilityReason): void {
  res.setHeader(
    "Cache-Control",
    reason === "temporary_failure" ? "no-store" : reason === "available"
      ? AVAILABILITY_CACHE_CONTROL
      : FALLBACK_CACHE_CONTROL,
  );
}

function handleRateLimit(error: SpotifyApiError, res: VercelResponse) {
  const retryAfterSeconds = error.retryAfterSeconds ?? 60;
  res.setHeader("Retry-After", String(retryAfterSeconds));
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(429).json({
    availability: { available: false, reason: "rate_limited" },
    error: "rate_limited",
    retryAfterSeconds,
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  if (!(await enforceRateLimit(req, res, "spotify", { limit: 30, windowSeconds: 60 }))) return;

  const mode = Array.isArray(req.query?.mode) ? req.query.mode[0] : req.query?.mode;
  if (mode === "availability") {
    try {
      const availability = await getSpotifyAvailability();
      setAvailabilityCache(res, availability.reason);
      res.setHeader("X-Content-Type-Options", "nosniff");
      return res.status(200).json({ availability });
    } catch (error) {
      if (error instanceof SpotifyApiError && error.kind === "rate_limit") return handleRateLimit(error, res);
      console.error("Spotify availability check failed", error instanceof SpotifyApiError ? error.upstreamStatus ?? "upstream_error" : "unexpected_error");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("X-Content-Type-Options", "nosniff");
      return res.status(200).json({ availability: { available: false, reason: "temporary_failure" } });
    }
  }

  try {
    const data = await getSpotifyWidgetData();
    setAvailabilityCache(res, data.availability.reason);
    if (data.availability.available) res.setHeader("Cache-Control", SUCCESS_CACHE_CONTROL);
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).json(data);
  } catch (error) {
    if (error instanceof SpotifyApiError && error.kind === "rate_limit") return handleRateLimit(error, res);
    console.error("Spotify listening request failed", error instanceof SpotifyApiError ? error.upstreamStatus ?? "upstream_error" : "unexpected_error");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).json({
      availability: { available: false, reason: "temporary_failure" },
      state: "unavailable",
      track: null,
      profileUrl: null,
    });
  }
}
