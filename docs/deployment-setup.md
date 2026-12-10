# Deployment setup

## Environment variables

Copy `.env.example` to `.env.local` for local development. Add the following values in Vercel under **Project > Settings > Environment Variables**. Select Production (and Preview if you use preview deployments), then redeploy after saving changes.

- `GEMINI_API_KEY`: The server-side Gemini key used by the portfolio assistant. Do not add a `VITE_` prefix.
- `SMTP_USER`: The full Gmail address that will send the portfolio email.
- `SMTP_APP_PASSWORD`: A Gmail App Password for `SMTP_USER`, not the account's normal password.
- `CONTACT_TO_EMAIL`: The Gmail inbox that receives contact form messages. The current portfolio address is `villanuevajohn519@gmail.com`; this can be the same address as `SMTP_USER`.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: The Upstash Redis REST credentials used for shared request limits and contact-delivery idempotency. Both are required on Vercel; without them, the API fails closed. Local Vite development can use an in-memory fallback.
- `VITE_SITE_URL`: Set to `https://ash-portfolio-five.vercel.app`. The build uses this value for the canonical URL, Open Graph URL, absolute sharing image, sitemap, and robots sitemap entry.

Secrets are read only by server-side API handlers. Do not prefix them with `VITE_`, add them to client code, or commit `.env.local`.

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
