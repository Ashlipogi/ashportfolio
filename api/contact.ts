import { createTransport } from "nodemailer";
import type { SentMessageInfo } from "nodemailer";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  claimContactDelivery,
  claimTurnstileToken,
  contactSubmissionKey,
  getContactDeliveryState,
  releaseDailySubmission,
  reserveDailySubmission,
  transitionContactDelivery,
  type ContactDeliveryState,
} from "./_lib/contact-delivery.js";
import { enforceRateLimit, parseJsonBody, respondMethodNotAllowed } from "./_lib/security.js";
import {
  isTurnstileTestSecret,
  PRODUCTION_HOSTNAME,
  TURNSTILE_TEST_SECRET,
  TURNSTILE_TEST_TOKEN,
  verifyTurnstileToken,
} from "./_lib/turnstile.js";

const MAX_BODY_BYTES = 8 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactSubmission = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
};

function logDevelopmentRejection(reason: string): void {
  if (!process.env.VERCEL && process.env.NODE_ENV !== "production") {
    console.info(`[contact:dev] rejected: ${reason}`);
  }
}

function readSubmission(body: Record<string, unknown>): ContactSubmission | null {
  const fields = ["name", "email", "subject", "message", "website"] as const;
  if (fields.some((field) => typeof body[field] !== "string")) return null;

  const submission = Object.fromEntries(
    fields.map((field) => [field, (body[field] as string).trim()]),
  ) as ContactSubmission;
  if (
    submission.name.length < 1 || submission.name.length > 100 ||
    submission.email.length > 254 || !EMAIL_PATTERN.test(submission.email) ||
    submission.subject.length < 1 || submission.subject.length > 160 ||
    submission.message.length < 10 || submission.message.length > 5_000 ||
    submission.website.length > 200
  ) return null;

  return submission;
}

function sendWasAccepted(info: SentMessageInfo): boolean {
  return Array.isArray(info.accepted) && info.accepted.length === 1 &&
    (!Array.isArray(info.rejected) || info.rejected.length === 0);
}

function respondForExistingState(state: ContactDeliveryState, res: VercelResponse) {
  if (state === "complete") return res.status(200).json({ accepted: true });
  if (state === "notification_attempted") {
    return res.status(409).json({ error: "delivery_in_progress" });
  }
  if (state === "notification_failed") {
    return res.status(502).json({ error: "notification_uncertain" });
  }
  if (state === "acknowledgement_attempted") {
    return res.status(502).json({ error: "acknowledgement_uncertain" });
  }
  return null;
}

async function moveDeliveryState(
  key: string,
  expected: ContactDeliveryState,
  next: ContactDeliveryState,
): Promise<boolean> {
  return transitionContactDelivery(key, expected, next);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return respondMethodNotAllowed(res);

  const body = parseJsonBody(req, MAX_BODY_BYTES);
  const submission = body && readSubmission(body);
  if (!submission) {
    logDevelopmentRejection("invalid_request_body");
    return res.status(400).json({ error: "invalid_request" });
  }
  if (submission.website) {
    logDevelopmentRejection("honeypot_triggered");
    return res.status(400).json({ error: "invalid_request" });
  }
  const turnstileToken = body.turnstileToken;
  if (typeof turnstileToken !== "string" || turnstileToken.length < 1 || turnstileToken.length > 2_048) {
    logDevelopmentRejection("missing_or_malformed_turnstile_token");
    return res.status(400).json({ error: "verification_failed" });
  }

  if (!(await enforceRateLimit(req, res, "contact-verification", { limit: 20, windowSeconds: 3_600 }))) {
    logDevelopmentRejection(res.statusCode === 429 ? "verification_attempts_rate_limited" : "rate_limit_store_unavailable");
    return;
  }

  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!turnstileSecret) {
    logDevelopmentRejection("turnstile_secret_missing");
    return res.status(503).json({ error: "verification_unavailable" });
  }
  const production = process.env.VERCEL === "1" || process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";
  if (production && isTurnstileTestSecret(turnstileSecret)) {
    console.error("Contact verification is misconfigured: a Turnstile testing key is set in production.");
    return res.status(503).json({ error: "verification_unavailable" });
  }
  const allowedHostnames = process.env.VERCEL === "1"
    ? [PRODUCTION_HOSTNAME]
    : [PRODUCTION_HOSTNAME, "localhost", "127.0.0.1", "::1"];
  const localTestVerification = !production && turnstileSecret === TURNSTILE_TEST_SECRET && turnstileToken === TURNSTILE_TEST_TOKEN;
  const verification = await verifyTurnstileToken(
    turnstileToken,
    turnstileSecret,
    allowedHostnames,
    localTestVerification,
  );
  if (verification === "unavailable") {
    logDevelopmentRejection("cloudflare_siteverify_unavailable");
    return res.status(503).json({ error: "verification_unavailable" });
  }
  if (verification !== "valid") {
    logDevelopmentRejection(`turnstile_${verification}`);
    return res.status(400).json({ error: "verification_failed" });
  }
  if (!localTestVerification) {
    try {
      if (!(await claimTurnstileToken(turnstileToken))) {
        logDevelopmentRejection("turnstile_token_replayed");
        return res.status(400).json({ error: "verification_failed" });
      }
    } catch (error) {
      console.error("Turnstile replay store unavailable", error instanceof Error ? error.name : "unknown_error");
      return res.status(503).json({ error: "verification_unavailable" });
    }
  }
  if (!(await enforceRateLimit(req, res, "contact", { limit: 3, windowSeconds: 3_600 }))) {
    logDevelopmentRejection(res.statusCode === 429 ? "accepted_submissions_rate_limited" : "rate_limit_store_unavailable");
    return;
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const appPassword = process.env.SMTP_APP_PASSWORD?.replace(/\s/g, "");
  const recipient = process.env.CONTACT_TO_EMAIL?.trim();
  if (!smtpUser || !appPassword || !recipient) {
    return res.status(503).json({ error: "service_unavailable" });
  }

  const configuredDailyLimit = process.env.CONTACT_DAILY_LIMIT ?? "30";
  const dailyLimit = Number(configuredDailyLimit);
  if (!Number.isInteger(dailyLimit) || dailyLimit < 1 || dailyLimit > 10_000) {
    return res.status(503).json({ error: "service_unavailable" });
  }

  const safeSubject = submission.subject.replace(/[\r\n]/g, " ");
  const deliveryKey = contactSubmissionKey({
    name: submission.name,
    email: submission.email.toLowerCase(),
    subject: safeSubject,
    message: submission.message,
  });

  let state: ContactDeliveryState | null;
  let reservation: Awaited<ReturnType<typeof reserveDailySubmission>> = null;
  try {
    state = await getContactDeliveryState(deliveryKey);
    if (state) {
      const response = respondForExistingState(state, res);
      if (response) return response;
    } else {
      reservation = await reserveDailySubmission(dailyLimit);
      if (!reservation) return res.status(429).json({ error: "daily_limit_reached" });
      if (!(await claimContactDelivery(deliveryKey))) {
        await releaseDailySubmission(reservation);
        reservation = null;
        state = await getContactDeliveryState(deliveryKey);
        if (state) return respondForExistingState(state, res);
        return res.status(503).json({ error: "service_unavailable" });
      }
    }
  } catch (error) {
    if (reservation) {
      try { await releaseDailySubmission(reservation); } catch { /* Keep error response generic. */ }
    }
    console.error("Contact delivery state unavailable", error instanceof Error ? error.name : "unknown_error");
    return res.status(503).json({ error: "service_unavailable" });
  }

  const transporter = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: smtpUser, pass: appPassword },
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 15_000,
  });

  if (!state) {
    try {
      const info = await transporter.sendMail({
        from: { name: "John Ashley Villanueva", address: smtpUser },
        to: recipient,
        replyTo: submission.email,
        subject: `Portfolio contact: ${safeSubject}`,
        text: [
          `Name: ${submission.name}`,
          `Email: ${submission.email}`,
          `Subject: ${safeSubject}`,
          "",
          submission.message,
        ].join("\n"),
      });

      if (!sendWasAccepted(info)) {
        await moveDeliveryState(deliveryKey, "notification_attempted", "notification_failed");
        if (reservation) await releaseDailySubmission(reservation);
        return res.status(502).json({ error: "notification_uncertain" });
      }
      if (!(await moveDeliveryState(deliveryKey, "notification_attempted", "notification_sent"))) {
        return res.status(503).json({ error: "service_unavailable" });
      }
      state = "notification_sent";
    } catch (error) {
      const responseCode = typeof error === "object" && error !== null && "responseCode" in error
        ? Number((error as { responseCode: unknown }).responseCode)
        : NaN;
      if (reservation && Number.isInteger(responseCode) && responseCode >= 400 && responseCode < 600) {
        try { await releaseDailySubmission(reservation); } catch { /* Preserve the reserved slot if release fails. */ }
      }
      try {
        await moveDeliveryState(deliveryKey, "notification_attempted", "notification_failed");
      } catch {
        // Leave the pre-send claim in place if Redis is unavailable; retries must not resend.
      }
      console.error("Gmail SMTP notification failed", error instanceof Error ? error.name : "unknown_error");
      return res.status(502).json({ error: "notification_uncertain" });
    }
  }

  if (state === "notification_sent") {
    try {
      if (!(await moveDeliveryState(deliveryKey, "notification_sent", "acknowledgement_attempted"))) {
        const currentState = await getContactDeliveryState(deliveryKey);
        if (currentState) return respondForExistingState(currentState, res);
        return res.status(503).json({ error: "service_unavailable" });
      }
    } catch (error) {
      console.error("Contact acknowledgment state unavailable", error instanceof Error ? error.name : "unknown_error");
      return res.status(503).json({ error: "service_unavailable" });
    }

    try {
      const info = await transporter.sendMail({
        from: { name: "John Ashley Villanueva", address: smtpUser },
        to: submission.email,
        subject: "Thanks for reaching out to John Ashley Villanueva",
        text: `Hi ${submission.name},\n\nThanks for reaching out. I've received your message and will get back to you as soon as possible.\n\nRegards,\nJohn Ashley Villanueva`,
      });
      if (!sendWasAccepted(info)) {
        return res.status(502).json({ error: "acknowledgement_uncertain" });
      }
      if (!(await moveDeliveryState(deliveryKey, "acknowledgement_attempted", "complete"))) {
        return res.status(503).json({ error: "service_unavailable" });
      }
      return res.status(200).json({ accepted: true });
    } catch (error) {
      console.error("Gmail SMTP acknowledgment failed", error instanceof Error ? error.name : "unknown_error");
      return res.status(502).json({ error: "acknowledgement_uncertain" });
    }
  }

  return res.status(503).json({ error: "service_unavailable" });
}
