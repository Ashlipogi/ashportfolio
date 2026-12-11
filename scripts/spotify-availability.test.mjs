import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

test("Spotify availability hides unsupported states and returns after Premium renewal", async (t) => {
  const vite = await createServer({
    configFile: false,
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  const spotify = await vite.ssrLoadModule("/api/_lib/spotify.ts");
  const originalFetch = globalThis.fetch;
  const originalDateNow = Date.now;
  const originalEnvironment = {
    SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
    SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
    SPOTIFY_REFRESH_TOKEN: process.env.SPOTIFY_REFRESH_TOKEN,
    SPOTIFY_ENABLED: process.env.SPOTIFY_ENABLED,
    SPOTIFY_PREMIUM_EXPIRES_AT: process.env.SPOTIFY_PREMIUM_EXPIRES_AT,
    VERCEL: process.env.VERCEL,
  };

  let fakeNow = originalDateNow();
  let product = "premium";
  let profileStatus = 200;
  let currentStatus = 204;
  let tokenStatus = 200;
  let fetchCount = 0;
  const useFakeTime = () => { Date.now = () => fakeNow; };
  const setCredentials = () => {
    process.env.SPOTIFY_CLIENT_ID = "test-client-id";
    process.env.SPOTIFY_CLIENT_SECRET = "test-client-secret";
    process.env.SPOTIFY_REFRESH_TOKEN = "test-refresh-token";
    process.env.SPOTIFY_ENABLED = "true";
    process.env.SPOTIFY_PREMIUM_EXPIRES_AT = "";
    delete process.env.VERCEL;
  };

  globalThis.fetch = async (input) => {
    fetchCount += 1;
    const url = new URL(String(input));
    if (url.hostname === "accounts.spotify.com") {
      if (tokenStatus !== 200) {
        return Response.json({ error: "invalid_grant" }, { status: tokenStatus });
      }
      return Response.json({ access_token: "test-access-token", expires_in: 3600 });
    }
    if (url.pathname === "/v1/me") {
      if (profileStatus !== 200) return Response.json({ error: "restricted" }, { status: profileStatus });
      return Response.json({ product });
    }
    if (url.pathname === "/v1/me/player/currently-playing") {
      return new Response(null, { status: currentStatus });
    }
    throw new Error("Unexpected mocked Spotify URL");
  };

  try {
    useFakeTime();

    await t.test("manual disable is terminal and makes no Spotify request", async () => {
      setCredentials();
      process.env.SPOTIFY_ENABLED = "false";
      fetchCount = 0;
      assert.deepEqual(await spotify.getSpotifyAvailability(), { available: false, reason: "manual_disabled" });
      assert.equal(fetchCount, 0);
    });

    await t.test("an expired configured timestamp hides the widget", async () => {
      setCredentials();
      process.env.SPOTIFY_PREMIUM_EXPIRES_AT = new Date(fakeNow - 1_000).toISOString();
      fetchCount = 0;
      assert.deepEqual(await spotify.getSpotifyAvailability(), { available: false, reason: "expiration_reached" });
      assert.equal(fetchCount, 0);
    });

    await t.test("invalid expiration values fail closed", async () => {
      setCredentials();
      process.env.SPOTIFY_PREMIUM_EXPIRES_AT = "February 2027";
      assert.deepEqual(await spotify.getSpotifyAvailability(), { available: false, reason: "expiration_invalid" });
    });

    await t.test("a non-Premium product hides the widget without calling playback", async () => {
      setCredentials();
      process.env.SPOTIFY_PREMIUM_EXPIRES_AT = "";
      product = "free";
      profileStatus = 200;
      fetchCount = 0;
      assert.deepEqual(await spotify.getSpotifyAvailability(), { available: false, reason: "premium_inactive" });
      assert.equal(fetchCount, 2);
    });

    await t.test("Premium renewal restores access after the cached profile check expires", async () => {
      product = "premium";
      fakeNow += 301_000;
      currentStatus = 204;
      assert.deepEqual(await spotify.getSpotifyAvailability(), { available: true, reason: "available" });
    });

    await t.test("revoked refresh authorization is distinguished from a Premium change", async () => {
      fakeNow += 3_601_000;
      profileStatus = 200;
      tokenStatus = 400;
      const result = await spotify.getSpotifyAvailability();
      assert.deepEqual(result, { available: false, reason: "authorization_required" });
    });

    await t.test("Spotify 429 responses preserve the retry delay", async () => {
      tokenStatus = 200;
      profileStatus = 200;
      product = "premium";
      fakeNow += 301_000;
      const previousFetch = globalThis.fetch;
      globalThis.fetch = async (input, init) => {
        const url = new URL(String(input));
        if (url.hostname === "accounts.spotify.com") {
          return Response.json({ access_token: "test-access-token-2", expires_in: 3600 });
        }
        if (url.pathname === "/v1/me") {
          return Response.json({ product: "premium" });
        }
        if (url.pathname === "/v1/me/player/currently-playing") {
          return new Response(null, { status: 429, headers: { "Retry-After": "90" } });
        }
        return previousFetch(input, init);
      };

      try {
        await assert.rejects(spotify.getSpotifyAvailability(), (error) => {
          assert.equal(error.kind, "rate_limit");
          assert.equal(error.retryAfterSeconds, 90);
          return true;
        });
      } finally {
        globalThis.fetch = previousFetch;
      }
    });
  } finally {
    globalThis.fetch = originalFetch;
    Date.now = originalDateNow;
    for (const [key, value] of Object.entries(originalEnvironment)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await vite.close();
  }
});
