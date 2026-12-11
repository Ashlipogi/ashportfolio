# Spotify Now Playing setup

The portfolio has a read-only Spotify widget. It checks your account through the Spotify Web API on the server. Visitors do not sign in, and the widget never starts or controls playback.

The Spotify Web API is currently available to personal projects through Spotify's **Personal** access tier. Personal apps are for non-commercial use, require Spotify Premium for the app owner, and permit the owner plus up to five other authorized Spotify accounts. Your portfolio visitors only read the public, normalized response from your own API endpoint; they do not become Spotify-authorized users. Spotify currently lists the currently-playing, recently-played, and current-profile endpoints in the Personal API reference. These requirements and access limits can change, so check the current [access tiers](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) before changing how the site is used.

## What the integration checks

- `GET /me` reads the authorized account's subscription product. If Spotify reports a non-Premium product, the widget is hidden. The subscription's exact end date is not available through this profile field.
- `GET /me/player/currently-playing` checks that the required listening endpoint is available and returns the current track, pause state, and progress when available.
- `GET /me/player/recently-played` supplies the recently played fallback when there is no current item.
- The authorization asks for `user-read-currently-playing`, `user-read-recently-played`, and `user-read-private`. The last scope is used only to read the `product` field for the Premium availability check. No playback modification, streaming, profile email, or playlist-write permission is requested.

The widget stays completely unrendered until the API confirms availability. Missing credentials, an expired configured date, disabled settings, revoked authorization, confirmed endpoint restrictions, or a non-Premium account keep it hidden. Temporary failures are retried; a Spotify `403` is treated as an access restriction and is **not** automatically labelled as Premium expiration. If playback is simply inactive while the API remains available, the widget stays visible and shows the latest available listening state.

## 1. Check Spotify account eligibility

1. Sign in to the Spotify account you want the portfolio to represent.
2. Confirm that this account has an active Premium plan. The Personal tier requires Premium for the developer/app owner. Spotify's API can report the account's current product, but does not provide an exact subscription expiry date to this integration.
3. The Spotify Developer Dashboard app is intended for personal, non-commercial use. If the integration becomes part of a commercial product, stop and check Spotify's Business access and review requirements.

See Spotify's current [Personal and Business access tiers](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) and [February 2026 platform update](https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security).

## 2. Create the Spotify app

1. Open the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).
2. Create an application named `AshPortfolio`. Choose Web API access and describe it as a personal portfolio listening-status widget.
3. In the app settings, add this exact Redirect URI:

   ```text
   http://127.0.0.1:8888/callback
   ```

   The local callback uses the loopback IP address and port `8888`; it is separate from the portfolio's Vite server on port `8080`. Redirect URIs must match exactly. Spotify documents the supported [redirect URI rules](https://developer.spotify.com/personal/documentation/web-api/concepts/redirect-uris).

4. Copy the app's Client ID and Client Secret. The local environment file has been prepared with the Client ID and Client Secret you supplied. Keep the Client Secret private.

## 3. Authorize your account and save the refresh token

The authorization script uses Spotify's server-side Authorization Code flow, checks OAuth `state`, binds its callback server to `127.0.0.1`, and requests only the three read-only scopes above. It saves the refresh token directly to `.env.local`; it does not print tokens or secrets.

1. Confirm `.env.local` contains the correct Client ID and Client Secret and the exact Redirect URI above. `.env.local` is ignored by Git.
2. From the repository root, run:

   ```bash
   npm run spotify:authorize
   ```

3. The command opens Spotify's permission page in your default browser. Sign in to the account with Premium and approve the requested read-only permissions. The callback page confirms success, and the token is saved to `.env.local` without appearing in the terminal.
4. If automatic browser opening is unavailable, the script writes a private one-time URL to `.spotify-auth-url.txt`. Open that URL while the command is waiting. The file is Git-ignored and removed after the callback or timeout.
5. Restart `npm run dev` after the token is saved so Vite loads the updated environment. Do not copy the refresh token into frontend code, a `VITE_` variable, screenshots, chat messages, or Git.

Spotify describes refresh tokens as password-like credentials. Dashboard refresh tokens last 180 days from authorization, and refreshing an access token does not extend that lifetime. The integration stores any rotated refresh token in Upstash Redis in Vercel, or back into `.env.local` during local development. If the token expires or is revoked, authorize again with the command above. See Spotify's [Authorization Code flow](https://developer.spotify.com/personal/documentation/web-api/concepts/authorization-code-flow) and [refresh-token guidance](https://developer.spotify.com/personal/documentation/web-api/concepts/refresh-tokens).

## 4. Premium expiry and widget visibility

Spotify does not return an exact Premium subscription end date. The server checks the current account `product` through `/me` and verifies that the playback endpoint remains available. When Spotify reports a non-Premium product, the server hides the widget. It checks availability about once a minute while the page is open; after a Premium-related restriction, it backs off exponentially up to 30 minutes and restores the widget when Spotify reports Premium and API access returns.

An optional ISO 8601 timestamp can provide a local cutoff if you know the exact expiry date and time. Use a timezone-qualified format such as `YYYY-MM-DDTHH:mm:ss+08:00`; the repository value is intentionally blank until you enter the exact value.

```env
SPOTIFY_PREMIUM_EXPIRES_AT=
```

This is only an example format. The repository value is intentionally blank because the exact date and time were not provided. Do not use an estimated date. If you later renew, clear or update the timestamp; a timestamp that has passed continues to hide the widget even if Spotify Premium is active again.

Set `SPOTIFY_ENABLED=false` to hide the integration manually. Set it to `true` to allow it to operate again. If it is omitted, the server treats it as enabled but still requires all Spotify credentials and API checks to pass.

## 5. Run and test locally

The existing local workflow remains on `http://localhost:8080`; `vite.config.ts` now mounts `/api/spotify` alongside the existing local chat and contact handlers. Start Vite as usual:

```bash
npm run dev
```

After the OAuth callback has completed and the server has restarted, inspect the sanitized availability response:

```powershell
Invoke-RestMethod -Uri 'http://localhost:8080/api/spotify?mode=availability'
```

When it reports `{ available: true, reason: "available" }`, open the widget and inspect its activity response:

```powershell
Invoke-RestMethod -Uri 'http://localhost:8080/api/spotify?mode=activity'
```

That response contains only widget state, track title, artist names, optional album/artwork/progress, Spotify links, and a safe availability reason. It never returns tokens or raw Spotify responses. Do not share the activity response publicly if you do not want your listening activity disclosed.

The availability check runs while the widget is collapsed and discards listening details; the current and recent track information shown in the widget is fetched only while the panel is open. Checks pause in hidden tabs and resume when the tab becomes visible. Responses are cached briefly at the Vercel edge (60 seconds for availability, 30 seconds for activity), without stale playback responses. The API rate-limits callers and observes Spotify `Retry-After` responses.

Local Vite development uses per-process memory for rate limiting. Production uses the existing Upstash variables; the Spotify API also uses that server-side store to persist a rotated refresh token. No extra package is required.

Run the mocked availability checks to verify manual disable, configured expiry, expired Premium, renewal recovery, revoked authorization, and Spotify rate limits without calling Spotify:

```bash
npm run test:spotify
```

## 6. Add Vercel environment variables

In Vercel, open **Project → Settings → Environment Variables**. Add the following as server-side variables in **Production**; do not prefix any Spotify secret with `VITE_`:

| Variable | Value |
|---|---|
| `SPOTIFY_CLIENT_ID` | The app's Client ID |
| `SPOTIFY_CLIENT_SECRET` | The app's Client Secret |
| `SPOTIFY_REFRESH_TOKEN` | The token saved to `.env.local` by the authorization command |
| `SPOTIFY_ENABLED` | `true` |
| `SPOTIFY_PREMIUM_EXPIRES_AT` | Leave blank unless you know the exact ISO expiry timestamp |
| `SPOTIFY_PROFILE_URL` | Optional public Spotify profile URL used only in available inactive playback UI |

The local-only `SPOTIFY_REDIRECT_URI` is not used by the production API, so it does not need to be added to Vercel. The server also needs the project's existing `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` variables for the rate limiter and rotated-token storage.

Save the variables and redeploy the site; Vercel functions read environment variables from a deployment. This repository does not deploy automatically. Keep Spotify variables out of Preview unless you intentionally want to authorize and test those deployments. The widget remains hidden without complete, valid server credentials.

## 7. Troubleshooting

| Result | Meaning and next step |
|---|---|
| Widget stays hidden with `missing_credentials` | The refresh token is not saved locally or not configured in Vercel. Run the authorization command locally, or copy the resulting token into Vercel and redeploy. |
| `authorization_required` | The refresh token expired, was revoked, or was replaced. Run `npm run spotify:authorize`; for Vercel, replace `SPOTIFY_REFRESH_TOKEN` and redeploy. |
| `configuration_invalid` | Check the Client ID, Client Secret, `SPOTIFY_ENABLED`, and Vercel variables. A bad app credential is not fixed by reauthorizing your Spotify account. |
| `premium_inactive` | Spotify's profile endpoint reports a non-Premium account. The widget retries with backoff so it can return after Premium is active again. |
| `access_restricted` | Spotify returned an authorization or endpoint restriction. This does not by itself prove Premium expired. Confirm the app scopes and access tier, reauthorize if needed, and retry later. |
| HTTP `429` | The API is rate-limited. The integration waits for Spotify's `Retry-After` value before retrying. A quota response may require waiting longer. |
| `temporary_failure` | A network or Spotify service issue occurred. The widget remains hidden until the first successful check; after it has been available, transient playback errors do not keep stale track information visible. Automatic checks use exponential backoff. |
| `expiration_invalid` | Use a valid timezone-qualified ISO 8601 timestamp or clear the variable. An invalid configured timestamp hides the widget safely. |
| `expiration_reached` | The configured manual cutoff has passed. Clear or update it after renewal, then redeploy Vercel if this is production. |
| OAuth says redirect URI mismatch | Add `http://127.0.0.1:8888/callback` exactly to the Spotify app and rerun the command. |
| Premium renewal does not restore the widget | Clear/update any configured cutoff. If the refresh token is still valid, the page retries after backoff; if authorization was revoked, authorize again. Vercel variable changes require a deployment. |

## 8. Disable or revoke access

- Set `SPOTIFY_ENABLED=false` in Vercel and redeploy to keep the widget hidden while retaining credentials.
- To remove the integration from production, delete the Spotify environment variables in Vercel and redeploy. Visitors will not see a disabled placeholder.
- To revoke Spotify account access, open [Spotify's app access page](https://www.spotify.com/account/apps/) and remove the AshPortfolio app. Reauthorization is required to use it again.

## Manual activation checklist

1. In Spotify Developer Dashboard, confirm the `AshPortfolio` app has the exact redirect URI `http://127.0.0.1:8888/callback` and the account owner has Premium.
2. Run `npm run spotify:authorize` from this repository and approve the read-only access in Spotify. The script saves the refresh token locally.
3. Restart `npm run dev`, then check `/api/spotify?mode=availability` at `http://localhost:8080` and open the widget while music is playing to verify it.
4. Add the Spotify ID, Secret, saved refresh token, `SPOTIFY_ENABLED=true`, and existing Upstash variables to Vercel Production. Leave the manual expiry empty unless you have its exact timestamp.
5. Redeploy the portfolio from Vercel. No automatic deployment or remote Vercel setting change is performed by this implementation.
