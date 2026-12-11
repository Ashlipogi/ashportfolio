# Deployment setup

## Environment variables

Copy `.env.example` to `.env.local` for local development. Add the following values in Vercel under **Project > Settings > Environment Variables**. Select Production (and Preview if you use preview deployments), then redeploy after saving changes.

- `GEMINI_API_KEY`: The server-side Gemini key used by the portfolio assistant. Do not add a `VITE_` prefix.
- `SMTP_USER`: The full Gmail address that will send the portfolio email.
- `SMTP_APP_PASSWORD`: A Gmail App Password for `SMTP_USER`, not the account's normal password.
- `CONTACT_TO_EMAIL`: The Gmail inbox that receives contact form messages. The current portfolio address is `villanuevajohn519@gmail.com`; this can be the same address as `SMTP_USER`.
- `CONTACT_DAILY_LIMIT`: Maximum new contact notifications accepted per UTC day, enforced with Upstash. Defaults to `30`; valid values are 1–10,000.
- `VITE_TURNSTILE_SITE_KEY`: Public Cloudflare Turnstile site key used by the contact form browser widget. It is embedded in the frontend at build time and is not a secret.
- `TURNSTILE_SECRET_KEY`: Private Turnstile secret used only by `api/contact.ts` to validate tokens. Never prefix it with `VITE_`.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: The Upstash Redis REST credentials used for shared request limits and contact-delivery idempotency. Both are required on Vercel; without them, the API fails closed. Local Vite development can use an in-memory fallback.
- `VITE_SITE_URL`: Set to `https://ash-portfolio-five.vercel.app`. The build uses this value for the canonical URL, Open Graph URL, absolute sharing image, sitemap, and robots sitemap entry.

Secrets are read only by server-side API handlers. Do not prefix them with `VITE_`, add them to client code, or commit `.env.local`.

For Spotify Now Playing setup, including its read-only OAuth scopes, Premium availability behavior, and Vercel variables, see [Spotify setup](./spotify-setup.md).

## Cloudflare Turnstile setup

1. Sign in or create a free account at [Cloudflare](https://dash.cloudflare.com/), then open **Turnstile** and choose **Add widget**.
2. Give the widget a recognizable name such as `Ash Portfolio Contact` and select **Managed** mode.
3. Add the hostname `ash-portfolio-five.vercel.app` (hostnames are entered without `https://` or a path). For local development, add `localhost` and `127.0.0.1` to this same widget, or create a separate development widget and use its keys locally.
4. Create the widget and copy its site key and secret key. Put the site key in `VITE_TURNSTILE_SITE_KEY` and the secret in `TURNSTILE_SECRET_KEY`. The secret must only exist in server-side environment variables.
5. In Vercel, open **Project > Settings > Environment Variables**. Add `VITE_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` to Production. Add them to Preview/Development only if those environments use a hostname allowed by both the Cloudflare widget and API. Add `CONTACT_DAILY_LIMIT=30` and the Upstash variables there as well.
6. Redeploy so the Vite build receives the site key and the serverless function receives the secret. The API expects the Turnstile action `contact_form` and, in Vercel, accepts only the production hostname above. Preview deployment hostnames are rejected unless explicitly added to the hostname allowlist in `api/_lib/turnstile.ts`.

The browser clears and resets the widget after each submission attempt and when a token expires. The API validates each token with Cloudflare Siteverify, checks the hostname and action, and atomically prevents token replay with Upstash. Turnstile tokens are single use and expire after five minutes ([Cloudflare server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)). The daily counter reserves capacity before sending, releases it after definite SMTP rejection, and conservatively holds a slot if SMTP acceptance is ambiguous. It resets at UTC midnight.

### Local Turnstile testing

For local development only, Cloudflare documents the always-pass test pair:

- `VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA`
- `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA`

Set these in `.env.local` and restart `npm run dev`. With the official always-pass test site key, the local app shows a development-only verified indicator and supplies Cloudflare's documented dummy token. This avoids loading the third-party challenge iframe in local testing; the API still calls Cloudflare Siteverify using the test secret. Cloudflare's test Siteverify response uses hostname `example.com` and omits the `action`; the local API accepts only that documented response when both the exact test secret and dummy token are present. The fixed test token is excluded from token-replay storage so repeated local testing works, while form idempotency and the three-per-hour accepted-submission limit still apply. Development Upstash keys use a separate namespace from production. Never put these test credentials in Vercel: the API explicitly rejects Cloudflare testing secrets on Vercel and production runtime environments.

Production continues to require successful Siteverify validation with the exact production hostname and `contact_form` action, plus one-time token replay protection. See [Cloudflare's testing keys and responses](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) for the documented behavior.

## Gmail App Password setup

1. Sign in to the Google Account that will send the mail and open [Google Account Security](https://myaccount.google.com/security).
2. Turn on **2-Step Verification** if it is not already enabled.
3. Open [App Passwords](https://myaccount.google.com/apppasswords). Google requires 2-Step Verification before this option is available.
4. Create an app password, naming it something recognizable such as `Ash Portfolio Vercel`.
5. Copy the generated 16-character password. Put it in `SMTP_APP_PASSWORD`; you may omit spaces when entering it. Never use the regular Gmail account password.
6. Set `SMTP_USER` to that Gmail address and `CONTACT_TO_EMAIL` to the inbox that should receive form submissions.

Google may not offer App Passwords for accounts enrolled only with security keys, managed work or school accounts, or Advanced Protection. Google's [App Password help](https://support.google.com/mail/answer/185833) describes those restrictions. If the option is unavailable, this App Password integration cannot authenticate with that account.

## Vercel setup

- Use the repository root as the project root.
- Build command: `npm run build`.
- Output directory: `dist`.
- Keep the default `api/` serverless function directory. Vercel discovers `api/chat.ts` and `api/contact.ts` there; the handlers use the Node.js runtime.
- Add all required environment variables above in Vercel. The contact endpoint awaits both SMTP sends before responding.
- Redeploy after adding or changing environment variables. Check the deployment's `/robots.txt`, `/sitemap.xml`, and page source for the production URLs.

The contact endpoint fingerprints the normalized submission and stores only its hash and delivery state in Upstash for 24 hours. It marks each email attempt before sending. If a Gmail SMTP timeout leaves acceptance uncertain, the same submission is not resent automatically, preventing duplicate notifications. If the notification reached the inbox but the acknowledgment failed, the page reports that partial result; the visitor should not submit the same message again.

## Gmail and serverless delivery note

The handler uses TLS to `smtp.gmail.com` on port 465 and awaits each send. Vercel permits outbound SMTP except port 25, but recommends a specialized email provider for production workloads ([Vercel SMTP guidance](https://vercel.com/kb/guide/serverless-functions-and-smtp)). Nodemailer also notes that Gmail can block unusual server sign-ins and is not designed for automated production sending ([Nodemailer Gmail guide](https://nodemailer.com/usage/using-gmail/)). This implementation follows the requested Gmail setup; delivery still depends on Google's account security and sending limits.
