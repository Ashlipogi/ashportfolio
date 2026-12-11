import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

export type SpotifyWidgetState = "playing" | "paused" | "recent" | "offline" | "unavailable";
export type SpotifyAvailabilityReason =
  | "available"
  | "manual_disabled"
  | "configuration_invalid"
  | "expiration_reached"
  | "expiration_invalid"
  | "missing_credentials"
  | "authorization_required"
  | "premium_inactive"
  | "access_restricted"
  | "temporary_failure";

export type SpotifyAvailability = {
  available: boolean;
  reason: SpotifyAvailabilityReason;
};

export type SpotifyTrack = {
  title: string;
  artists: string[];
  album: string | null;
  artworkUrl: string | null;
  spotifyUrl: string;
  durationMs: number | null;
  progressMs: number | null;
};

export type SpotifyWidgetData = {
  availability: SpotifyAvailability;
  state: SpotifyWidgetState;
  track: SpotifyTrack | null;
  profileUrl: string | null;
};

type SpotifyItem = {
  type?: unknown;
  name?: unknown;
  artists?: Array<{ name?: unknown }>;
  album?: { name?: unknown; images?: Array<{ url?: unknown }> };
  show?: { name?: unknown; images?: Array<{ url?: unknown }> };
  images?: Array<{ url?: unknown }>;
  external_urls?: { spotify?: unknown };
  duration_ms?: unknown;
};

type SpotifyApiErrorKind = "authorization" | "configuration" | "access_restricted" | "rate_limit" | "upstream";

export class SpotifyApiError extends Error {
  constructor(
    readonly kind: SpotifyApiErrorKind,
    readonly upstreamStatus?: number,
    readonly retryAfterSeconds?: number,
  ) {
    super("Spotify is temporarily unavailable");
    this.name = "SpotifyApiError";
  }
}

const SPOTIFY_API = "https://api.spotify.com/v1";
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const REQUEST_TIMEOUT_MS = 8_000;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/i;

let cachedAccessToken: { value: string; expiresAt: number } | null = null;
let cachedPremiumResult: { product: string | null; expiresAt: number } | null = null;
let cachedRefreshToken: string | null = null;
let accessTokenRefreshInFlight: Promise<string> | null = null;
const REFRESH_TOKEN_KEY = `portfolio:spotify:${process.env.VERCEL_ENV || "local"}:refresh-token`;

function readCredentials(): { clientId: string; clientSecret: string; refreshToken: string } | null {
  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN?.trim();
  if (!clientId || !clientSecret || !refreshToken) return null;
  return { clientId, clientSecret, refreshToken };
}

function profileUrl(): string | null {
  const rawUrl = process.env.SPOTIFY_PROFILE_URL?.trim();
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "open.spotify.com" ||
      !/^\/(user|artist)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)
    ) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function baseAvailability(): SpotifyAvailability {
  const enabled = process.env.SPOTIFY_ENABLED?.trim().toLowerCase();
  if (enabled === "false") return { available: false, reason: "manual_disabled" };
  if (enabled && enabled !== "true") return { available: false, reason: "configuration_invalid" };

  const expiration = process.env.SPOTIFY_PREMIUM_EXPIRES_AT?.trim();
  if (expiration) {
    if (!ISO_TIMESTAMP.test(expiration)) return { available: false, reason: "expiration_invalid" };
    const expiresAt = Date.parse(expiration);
    if (!Number.isFinite(expiresAt)) return { available: false, reason: "expiration_invalid" };
    if (Date.now() >= expiresAt) return { available: false, reason: "expiration_reached" };
  }

  if (!readCredentials()) return { available: false, reason: "missing_credentials" };
  return { available: true, reason: "available" };
}

function retryAfter(response: Response): number | undefined {
  const value = response.headers.get("retry-after");
  if (!value) return undefined;
  const seconds = Number(value);
  if (!Number.isFinite(seconds)) return undefined;
  return Math.min(Math.max(Math.ceil(seconds), 1), 86_400);
}

function apiError(response: Response): SpotifyApiError {
  if (response.status === 401) return new SpotifyApiError("authorization", response.status);
  if (response.status === 403) return new SpotifyApiError("access_restricted", response.status);
  if (response.status === 429) return new SpotifyApiError("rate_limit", response.status, retryAfter(response));
  return new SpotifyApiError("upstream", response.status);
}

async function tokenError(response: Response): Promise<SpotifyApiError> {
  if (response.status === 429) return new SpotifyApiError("rate_limit", response.status, retryAfter(response));
  if (response.status === 401 || response.status === 403) return new SpotifyApiError("authorization", response.status);
  if (response.status === 400) {
    let errorCode = "";
    try {
      const body = await response.json() as { error?: unknown };
      if (typeof body.error === "string") errorCode = body.error;
    } catch {
      // Treat an unreadable token error as an app configuration problem without exposing its body.
    }
    if (errorCode === "invalid_grant") return new SpotifyApiError("authorization", response.status);
    return new SpotifyApiError("configuration", response.status);
  }
  return new SpotifyApiError("upstream", response.status);
}

async function upstashCommand(command: string[]): Promise<unknown> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new SpotifyApiError("upstream");

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      cache: "no-store",
      signal: AbortSignal.timeout(3_000),
    });
  } catch {
    throw new SpotifyApiError("upstream");
  }

  if (!response.ok) throw new SpotifyApiError("upstream", response.status);
  let result: { result?: unknown; error?: unknown };
  try {
    result = await response.json() as typeof result;
  } catch {
    throw new SpotifyApiError("upstream", response.status);
  }
  if (result.error) throw new SpotifyApiError("upstream", response.status);
  return result.result;
}

async function storedRefreshToken(credentials: { refreshToken: string }): Promise<string> {
  if (cachedRefreshToken) return cachedRefreshToken;

  if (process.env.VERCEL === "1") {
    const stored = await upstashCommand(["GET", REFRESH_TOKEN_KEY]);
    if (typeof stored === "string" && stored) {
      cachedRefreshToken = stored;
      return stored;
    }
  }

  cachedRefreshToken = credentials.refreshToken;
  return cachedRefreshToken;
}

function updateEnvironmentFile(source: string, refreshToken: string): string {
  const lines = source.split(/\r?\n/);
  const output: string[] = [];
  let replaced = false;
  for (const line of lines) {
    if (!/^\s*SPOTIFY_REFRESH_TOKEN\s*=/.test(line)) {
      output.push(line);
    } else if (!replaced) {
      output.push(`SPOTIFY_REFRESH_TOKEN=${refreshToken}`);
      replaced = true;
    }
  }
  if (!replaced) output.push(`SPOTIFY_REFRESH_TOKEN=${refreshToken}`);
  const lineEnding = source.includes("\r\n") ? "\r\n" : "\n";
  return `${output.join(lineEnding)}${source.endsWith("\n") ? lineEnding : ""}`;
}

async function persistRefreshToken(refreshToken: string): Promise<void> {
  if (process.env.VERCEL === "1") {
    const result = await upstashCommand(["SET", REFRESH_TOKEN_KEY, refreshToken]);
    if (result !== "OK") throw new SpotifyApiError("upstream");
  } else {
    const envPath = resolve(process.cwd(), ".env.local");
    let source: string;
    try {
      source = await readFile(envPath, "utf8");
    } catch {
      throw new SpotifyApiError("upstream");
    }
    try {
      await writeFile(envPath, updateEnvironmentFile(source, refreshToken), "utf8");
    } catch {
      throw new SpotifyApiError("upstream");
    }
  }
  cachedRefreshToken = refreshToken;
}

async function performAccessTokenRefresh(): Promise<string> {
  const credentials = readCredentials();
  if (!credentials) throw new SpotifyApiError("authorization");
  const refreshToken = await storedRefreshToken(credentials);
  const authorization = Buffer.from(`${credentials.clientId}:${credentials.clientSecret}`).toString("base64");
  const body = new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken });

  let response: Response;
  try {
    response = await fetch(SPOTIFY_TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new SpotifyApiError("upstream");
  }

  if (!response.ok) throw await tokenError(response);

  let tokenData: { access_token?: unknown; expires_in?: unknown; refresh_token?: unknown };
  try {
    tokenData = await response.json() as typeof tokenData;
  } catch {
    throw new SpotifyApiError("upstream", response.status);
  }
  if (typeof tokenData.access_token !== "string" || typeof tokenData.expires_in !== "number") {
    throw new SpotifyApiError("upstream", response.status);
  }

  if (typeof tokenData.refresh_token === "string" && tokenData.refresh_token && tokenData.refresh_token !== refreshToken) {
    await persistRefreshToken(tokenData.refresh_token);
  }

  cachedAccessToken = {
    value: tokenData.access_token,
    expiresAt: Date.now() + Math.max(tokenData.expires_in, 60) * 1_000,
  };
  return cachedAccessToken.value;
}

async function refreshAccessToken(force = false): Promise<string> {
  if (!force && cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 30_000) {
    return cachedAccessToken.value;
  }
  if (accessTokenRefreshInFlight) return accessTokenRefreshInFlight;

  accessTokenRefreshInFlight = performAccessTokenRefresh();
  try {
    return await accessTokenRefreshInFlight;
  } finally {
    accessTokenRefreshInFlight = null;
  }
}

async function spotifyGet(path: string): Promise<Response> {
  let accessToken = await refreshAccessToken();
  let response: Response;

  const request = (token: string) => fetch(`${SPOTIFY_API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  try {
    response = await request(accessToken);
    if (response.status === 401) {
      accessToken = await refreshAccessToken(true);
      response = await request(accessToken);
    }
  } catch (error) {
    if (error instanceof SpotifyApiError) throw error;
    throw new SpotifyApiError("upstream");
  }

  if (!response.ok && response.status !== 204) throw apiError(response);
  return response;
}

async function accountProduct(): Promise<string | null> {
  if (cachedPremiumResult && cachedPremiumResult.expiresAt > Date.now()) {
    return cachedPremiumResult.product;
  }

  const response = await spotifyGet("/me");
  if (response.status !== 200) throw new SpotifyApiError("upstream", response.status);

  let profile: { product?: unknown };
  try {
    profile = await response.json() as typeof profile;
  } catch {
    throw new SpotifyApiError("upstream", response.status);
  }

  const product = typeof profile.product === "string" ? profile.product.toLowerCase() : null;
  cachedPremiumResult = { product, expiresAt: Date.now() + 5 * 60_000 };
  return product;
}

async function verifySpotifyAccess(): Promise<SpotifyAvailability> {
  const configured = baseAvailability();
  if (!configured.available) return configured;

  try {
    const product = await accountProduct();
    if (product && product !== "premium") return { available: false, reason: "premium_inactive" };

    const accessCheck = await spotifyGet("/me/player/currently-playing?additional_types=episode");
    await accessCheck.body?.cancel();
    return { available: true, reason: "available" };
  } catch (error) {
    if (error instanceof SpotifyApiError && error.kind === "rate_limit") throw error;
    if (error instanceof SpotifyApiError && error.kind === "authorization") {
      return { available: false, reason: "authorization_required" };
    }
    if (error instanceof SpotifyApiError && error.kind === "configuration") {
      return { available: false, reason: "configuration_invalid" };
    }
    if (error instanceof SpotifyApiError && error.kind === "access_restricted") {
      return { available: false, reason: "access_restricted" };
    }
    return { available: false, reason: "temporary_failure" };
  }
}

function safeSpotifyLink(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "open.spotify.com" ||
      !/^\/(track|episode)\/[A-Za-z0-9]+\/?$/.test(url.pathname)
    ) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function safeArtworkUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !["i.scdn.co", "image-cdn-ak.spotifycdn.com"].includes(url.hostname)
    ) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function safeText(value: unknown, maxLength = 180): string | null {
  return typeof value === "string" && value.trim()
    ? value.trim().slice(0, maxLength)
    : null;
}

function firstArtwork(...sources: Array<Array<{ url?: unknown }> | undefined>): string | null {
  for (const source of sources) {
    const artwork = safeArtworkUrl(source?.[0]?.url);
    if (artwork) return artwork;
  }
  return null;
}

function normalizeTrack(
  item: SpotifyItem | null | undefined,
  state: "playing" | "paused" | "recent",
  progressMs?: unknown,
): SpotifyTrack | null {
  const title = safeText(item?.name);
  const spotifyUrl = safeSpotifyLink(item?.external_urls?.spotify);
  if (!title || !spotifyUrl) return null;

  const artists = (item?.artists || [])
    .map((artist) => safeText(artist.name, 100))
    .filter((artist): artist is string => Boolean(artist))
    .slice(0, 5);
  const album = safeText(item?.album?.name);
  const duration = typeof item?.duration_ms === "number" && item.duration_ms > 0
    ? Math.round(item.duration_ms)
    : null;
  const rawProgress = typeof progressMs === "number" && Number.isFinite(progressMs)
    ? Math.max(0, Math.round(progressMs))
    : null;
  const progress = duration !== null && rawProgress !== null
    ? Math.min(rawProgress, duration)
    : null;

  return {
    title,
    artists: artists.length ? artists : [safeText(item?.show?.name, 100) || "Spotify"],
    album,
    artworkUrl: firstArtwork(item?.album?.images, item?.images, item?.show?.images),
    spotifyUrl,
    durationMs: duration,
    progressMs: state === "recent" ? null : progress,
  };
}

function unavailableData(reason: SpotifyAvailabilityReason): SpotifyWidgetData {
  return {
    availability: { available: false, reason },
    state: "unavailable",
    track: null,
    profileUrl: profileUrl(),
  };
}

function reasonForError(error: unknown): SpotifyAvailabilityReason {
  if (error instanceof SpotifyApiError && error.kind === "authorization") return "authorization_required";
  if (error instanceof SpotifyApiError && error.kind === "configuration") return "configuration_invalid";
  if (error instanceof SpotifyApiError && error.kind === "access_restricted") return "access_restricted";
  return "temporary_failure";
}

export async function getSpotifyAvailability(): Promise<SpotifyAvailability> {
  return verifySpotifyAccess();
}

export async function getSpotifyWidgetData(): Promise<SpotifyWidgetData> {
  const configured = baseAvailability();
  if (!configured.available) return unavailableData(configured.reason);

  try {
    const product = await accountProduct();
    if (product && product !== "premium") return unavailableData("premium_inactive");

    const current = await spotifyGet("/me/player/currently-playing?additional_types=episode");
    if (current.status === 200) {
      let playback: { is_playing?: unknown; item?: SpotifyItem | null; progress_ms?: unknown };
      try {
        playback = await current.json() as typeof playback;
      } catch {
        throw new SpotifyApiError("upstream", current.status);
      }

      const state = playback.is_playing === true ? "playing" : "paused";
      const track = normalizeTrack(playback.item, state, playback.progress_ms);
      if (track) {
        return {
          availability: { available: true, reason: "available" },
          state,
          track,
          profileUrl: profileUrl(),
        };
      }
    }

    const recentResponse = await spotifyGet("/me/player/recently-played?limit=1");
    if (recentResponse.status === 204) {
      return {
        availability: { available: true, reason: "available" },
        state: "offline",
        track: null,
        profileUrl: profileUrl(),
      };
    }

    let recent: { items?: Array<{ track?: SpotifyItem | null }> };
    try {
      recent = await recentResponse.json() as typeof recent;
    } catch {
      throw new SpotifyApiError("upstream", recentResponse.status);
    }
    const track = normalizeTrack(recent.items?.[0]?.track, "recent");
    return {
      availability: { available: true, reason: "available" },
      state: track ? "recent" : "offline",
      track,
      profileUrl: profileUrl(),
    };
  } catch (error) {
    if (error instanceof SpotifyApiError && error.kind === "rate_limit") throw error;
    return unavailableData(reasonForError(error));
  }
}
