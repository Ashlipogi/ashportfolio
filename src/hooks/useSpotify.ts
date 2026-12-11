import { useCallback, useEffect, useRef, useState } from "react";

export type SpotifyTrack = {
  title: string;
  artists: string[];
  album: string | null;
  artworkUrl: string | null;
  spotifyUrl: string;
  durationMs: number | null;
  progressMs: number | null;
};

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
  | "temporary_failure"
  | "rate_limited";

export type SpotifyWidgetData = {
  availability: { available: boolean; reason: SpotifyAvailabilityReason };
  state: SpotifyWidgetState;
  track: SpotifyTrack | null;
  profileUrl: string | null;
};

type AvailabilityResponse = {
  availability: SpotifyWidgetData["availability"];
};

const ACTIVE_CHECK_INTERVAL_MS = 60_000;
const MAX_RECOVERY_INTERVAL_MS = 30 * 60_000;
const RETRYABLE_REASONS: SpotifyAvailabilityReason[] = [
  "premium_inactive",
  "access_restricted",
  "temporary_failure",
  "rate_limited",
];

const TERMINAL_REASONS: SpotifyAvailabilityReason[] = [
  "manual_disabled",
  "configuration_invalid",
  "expiration_reached",
  "expiration_invalid",
  "missing_credentials",
  "authorization_required",
];

function isReason(value: unknown): value is SpotifyAvailabilityReason {
  return [
    "available",
    "manual_disabled",
    "configuration_invalid",
    "expiration_reached",
    "expiration_invalid",
    "missing_credentials",
    "authorization_required",
    "premium_inactive",
    "access_restricted",
    "temporary_failure",
    "rate_limited",
  ].includes(String(value));
}

function isAvailabilityResponse(value: unknown): value is AvailabilityResponse {
  if (!value || typeof value !== "object") return false;
  const availability = (value as AvailabilityResponse).availability;
  return Boolean(
    availability &&
    typeof availability.available === "boolean" &&
    isReason(availability.reason),
  );
}

function isWidgetData(value: unknown): value is SpotifyWidgetData {
  if (!isAvailabilityResponse(value)) return false;
  const data = value as SpotifyWidgetData;
  if (!["playing", "paused", "recent", "offline", "unavailable"].includes(data.state)) return false;
  if (data.profileUrl !== null && typeof data.profileUrl !== "string") return false;
  if (data.track === null) return true;

  return Boolean(
    data.track &&
    typeof data.track.title === "string" &&
    Array.isArray(data.track.artists) &&
    typeof data.track.spotifyUrl === "string" &&
    (data.track.artworkUrl === null || typeof data.track.artworkUrl === "string") &&
    (data.track.album === null || typeof data.track.album === "string") &&
    (data.track.durationMs === null || typeof data.track.durationMs === "number") &&
    (data.track.progressMs === null || typeof data.track.progressMs === "number")
  );
}

function nextBackoff(attempt: number): number {
  return Math.min(60_000 * 2 ** Math.max(attempt - 1, 0), MAX_RECOVERY_INTERVAL_MS);
}

export function useSpotify(isPanelOpen: boolean) {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [availabilityReason, setAvailabilityReason] = useState<SpotifyAvailabilityReason | null>(null);
  const [data, setData] = useState<SpotifyWidgetData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const availabilityRef = useRef(false);
  const activityInFlightRef = useRef(false);
  const activityRetryAtRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let retryAttempt = 0;
    let nextDelay = ACTIVE_CHECK_INTERVAL_MS;
    let terminal = false;

    const schedule = (delay: number) => {
      nextDelay = delay;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (document.visibilityState === "visible") void checkAvailability();
      }, delay);
    };

    const checkAvailability = async () => {
      if (cancelled || document.visibilityState === "hidden" || terminal) return;
      if (Date.now() < activityRetryAtRef.current) {
        schedule(activityRetryAtRef.current - Date.now());
        return;
      }

      try {
        const response = await fetch("/api/spotify?mode=availability", {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (response.status === 429) {
          const retryAfterHeader = Number(response.headers.get("Retry-After"));
          const retryAfter = Number.isFinite(retryAfterHeader) && retryAfterHeader > 0
            ? retryAfterHeader * 1_000
            : nextBackoff(++retryAttempt);
          activityRetryAtRef.current = Date.now() + retryAfter;
          if (!cancelled) {
            setIsVerifying(false);
            setAvailabilityReason("rate_limited");
            setData(null);
            if (availabilityRef.current) setHasError(true);
            else setIsAvailable(false);
            schedule(Math.max(retryAfter, 1_000));
          }
          return;
        }

        if (!response.ok) throw new Error("availability_check_failed");
        const result: unknown = await response.json();
        if (!isAvailabilityResponse(result)) throw new Error("invalid_availability_response");

        const { availability } = result;
        if (cancelled) return;

        setIsVerifying(false);
        setAvailabilityReason(availability.reason);

        if (availability.available) {
          availabilityRef.current = true;
          setIsAvailable(true);
          retryAttempt = 0;
          terminal = false;
          setHasError(false);
          schedule(ACTIVE_CHECK_INTERVAL_MS);
          return;
        }

        setData(null);
        const keepVisibleDuringTransientFailure = availabilityRef.current &&
          ["temporary_failure", "rate_limited"].includes(availability.reason);
        if (!keepVisibleDuringTransientFailure) {
          availabilityRef.current = false;
          setIsAvailable(false);
        } else {
          setHasError(true);
        }
        if (TERMINAL_REASONS.includes(availability.reason)) {
          terminal = true;
          window.clearTimeout(timer);
          return;
        }

        if (RETRYABLE_REASONS.includes(availability.reason)) {
          schedule(nextBackoff(++retryAttempt));
          return;
        }

        schedule(nextBackoff(++retryAttempt));
      } catch {
        if (cancelled) return;
        setIsVerifying(false);
        setAvailabilityReason("temporary_failure");
        setData(null);
        if (availabilityRef.current) setHasError(true);
        else setIsAvailable(false);
        schedule(nextBackoff(++retryAttempt));
      }
    };

    const resumeChecks = () => {
      if (document.visibilityState !== "visible" || terminal) return;
      window.clearTimeout(timer);
      void checkAvailability();
    };

    void checkAvailability();
    document.addEventListener("visibilitychange", resumeChecks);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resumeChecks);
    };
  }, []);

  const fetchActivity = useCallback(async () => {
    if (activityInFlightRef.current || Date.now() < activityRetryAtRef.current) return;
    activityInFlightRef.current = true;
    setIsLoading(true);

    try {
      const response = await fetch("/api/spotify?mode=activity", {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (response.status === 429) {
        const retryAfterHeader = Number(response.headers.get("Retry-After"));
        const retryAfterSeconds = Number.isFinite(retryAfterHeader) && retryAfterHeader > 0
          ? retryAfterHeader
          : 60;
        activityRetryAtRef.current = Date.now() + retryAfterSeconds * 1_000;
        setData(null);
        setHasError(true);
        return;
      }

      if (!response.ok) throw new Error("listening_status_unavailable");
      const result: unknown = await response.json();
      if (!isWidgetData(result)) throw new Error("invalid_listening_status");

      if (!result.availability.available) {
        setData(null);
        setAvailabilityReason(result.availability.reason);
        if (result.availability.reason !== "temporary_failure") {
          availabilityRef.current = false;
          setIsAvailable(false);
        }
        setHasError(true);
        return;
      }

      activityRetryAtRef.current = 0;
      availabilityRef.current = true;
      setIsAvailable(true);
      setAvailabilityReason("available");
      setData(result);
      setHasError(false);
    } catch {
      setData(null);
      setHasError(true);
    } finally {
      activityInFlightRef.current = false;
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPanelOpen || !isAvailable) return;

    const loadWhenVisible = () => {
      if (document.visibilityState === "visible") void fetchActivity();
    };
    setData(null);
    setHasError(false);
    loadWhenVisible();
    const interval = window.setInterval(loadWhenVisible, ACTIVE_CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", loadWhenVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", loadWhenVisible);
    };
  }, [fetchActivity, isAvailable, isPanelOpen]);

  return { isAvailable, isVerifying, availabilityReason, data, isLoading, hasError };
}
