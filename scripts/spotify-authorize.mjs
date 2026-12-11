import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile, unlink, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const PORT = 8888;
const DEFAULT_REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = [
  "user-read-currently-playing",
  "user-read-recently-played",
  "user-read-private",
];
const ENV_PATH = resolve(process.cwd(), ".env.local");
const AUTH_URL_PATH = resolve(process.cwd(), ".spotify-auth-url.txt");

function readLocalValue(source, key) {
  const keyPattern = new RegExp(`^\\s*${key}\\s*=\\s*(.*?)\\s*$`);
  for (const line of source.split(/\r?\n/)) {
    const match = line.match(keyPattern);
    if (!match) continue;
    const value = match[1];
    const quoted = value.match(/^(?:"([\s\S]*)"|'([\s\S]*)')$/);
    return quoted ? quoted[1] ?? quoted[2] : value;
  }
  return "";
}

function updateLocalValue(source, key, value) {
  const lines = source.split(/\r?\n/);
  const keyPattern = new RegExp(`^\\s*${key}\\s*=`);
  const output = [];
  let replaced = false;

  for (const line of lines) {
    if (!keyPattern.test(line)) {
      output.push(line);
      continue;
    }
    if (!replaced) output.push(`${key}=${value}`);
    replaced = true;
  }

  if (!replaced) {
    while (output.length && output[output.length - 1] === "") output.pop();
    if (output.length) output.push("");
    output.push(`${key}=${value}`);
  }

  const lineEnding = source.includes("\r\n") ? "\r\n" : "\n";
  return `${output.join(lineEnding)}${source.endsWith("\n") ? lineEnding : ""}`;
}

let envSource;
try {
  envSource = await readFile(ENV_PATH, "utf8");
} catch {
  console.error("Create .env.local from .env.example, then add your Spotify Client ID and Client Secret.");
  process.exit(1);
}

const clientId = readLocalValue(envSource, "SPOTIFY_CLIENT_ID");
const clientSecret = readLocalValue(envSource, "SPOTIFY_CLIENT_SECRET");
const configuredRedirect = readLocalValue(envSource, "SPOTIFY_REDIRECT_URI");
const redirectUri = configuredRedirect || DEFAULT_REDIRECT_URI;

if (!clientId || !clientSecret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local before authorizing.");
  process.exit(1);
}

if (redirectUri !== DEFAULT_REDIRECT_URI) {
  console.error(`SPOTIFY_REDIRECT_URI must exactly match ${DEFAULT_REDIRECT_URI}.`);
  process.exit(1);
}

const state = randomBytes(32).toString("hex");
const server = createServer();
let finished = false;

function respond(response, statusCode, title, message) {
  response.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
  response.end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><body style="font:16px system-ui;max-width:36rem;margin:4rem auto;padding:0 1rem;color:#111"><h1>${title}</h1><p>${message}</p></body></html>`);
}

function finish() {
  if (finished) return;
  finished = true;
  clearTimeout(timeout);
  void unlink(AUTH_URL_PATH).catch(() => {});
  server.close();
}

const timeout = setTimeout(() => {
  console.error("Spotify authorization timed out. Run npm run spotify:authorize again when ready.");
  finish();
  process.exitCode = 1;
}, 10 * 60_000);
timeout.unref();

server.on("request", async (request, response) => {
  const callbackUrl = new URL(request.url || "/", DEFAULT_REDIRECT_URI);
  if (callbackUrl.pathname !== "/callback") {
    respond(response, 404, "Not found", "This local server only handles Spotify authorization.");
    return;
  }

  if (callbackUrl.searchParams.get("state") !== state) {
    respond(response, 400, "Authorization could not be verified", "The security check failed. Close this tab and run the authorization command again.");
    finish();
    process.exitCode = 1;
    return;
  }

  if (callbackUrl.searchParams.has("error") || !callbackUrl.searchParams.get("code")) {
    respond(response, 400, "Spotify authorization was not completed", "Close this tab and run the authorization command again when ready.");
    finish();
    process.exitCode = 1;
    return;
  }

  try {
    const authorization = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: callbackUrl.searchParams.get("code"),
        redirect_uri: redirectUri,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!tokenResponse.ok) {
      respond(response, 502, "Spotify token exchange failed", `Spotify returned HTTP ${tokenResponse.status}. Check the Client ID, Client Secret, and exact redirect URI.`);
      finish();
      process.exitCode = 1;
      return;
    }

    const tokenData = await tokenResponse.json();
    if (typeof tokenData.refresh_token !== "string" || !tokenData.refresh_token) {
      respond(response, 502, "Spotify did not return a refresh token", "Run the command again and approve all requested read-only permissions.");
      finish();
      process.exitCode = 1;
      return;
    }

    envSource = updateLocalValue(envSource, "SPOTIFY_REFRESH_TOKEN", tokenData.refresh_token);
    await writeFile(ENV_PATH, envSource, "utf8");
    respond(response, 200, "Spotify authorization complete", "Your refresh token was saved securely in .env.local. You can close this tab.");
    console.log("Spotify authorization completed. The refresh token was saved to .env.local and was not printed.");
  } catch {
    respond(response, 502, "Spotify authorization failed", "Check your network connection and file permissions, then run the command again.");
    process.exitCode = 1;
  } finally {
    finish();
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is in use. Stop the other process and try again.`);
  } else {
    console.error("Could not start the local Spotify callback server.");
  }
  finish();
  process.exitCode = 1;
});

server.listen(PORT, "127.0.0.1", () => {
  const authorizationUrl = new URL("https://accounts.spotify.com/authorize");
  authorizationUrl.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: SCOPES.join(" "),
    state,
  }).toString();

  const browserCommand = process.platform === "win32"
    ? "rundll32.exe"
    : process.platform === "darwin"
      ? "open"
      : "xdg-open";
  const browserArguments = process.platform === "win32"
    ? ["url.dll,FileProtocolHandler", authorizationUrl.toString()]
    : [authorizationUrl.toString()];
  const browser = spawn(browserCommand, browserArguments, {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  browser.once("spawn", () => {
    browser.unref();
    console.log("Spotify authorization opened in your default browser.");
    console.log("The local callback server is listening on 127.0.0.1:8888 for up to 10 minutes.");
  });
  browser.once("error", async () => {
    try {
      await writeFile(AUTH_URL_PATH, `${authorizationUrl.toString()}\n`, "utf8");
      console.error("The browser could not be opened automatically. Open the private one-time link in .spotify-auth-url.txt.");
    } catch {
      console.error("The browser could not be opened and a private one-time link could not be saved. Check your default browser and try again.");
      finish();
      process.exitCode = 1;
    }
  });
});
