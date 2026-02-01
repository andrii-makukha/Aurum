import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

type MailDefaults = {
  to: string;
  from: string;
};

function required(name: string, value?: string) {
  const v = value?.trim();
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

function numEnv(name: string, fallback: number) {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function boolEnv(name: string, fallback: boolean) {
  const raw = process.env[name];
  if (raw == null) return fallback;
  return ["1", "true", "yes", "on"].includes(String(raw).toLowerCase());
}

function strEnv(name: string, fallback?: string) {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : fallback;
}

// Cache transporter between invocations (warm serverless instances)
let cachedTransporter: Transporter<SMTPTransport.SentMessageInfo> | null = null;

// Cache verify promise too (avoid double verify under parallel requests)
let verifyPromise: Promise<void> | null = null;

export function getMailer(): Transporter<SMTPTransport.SentMessageInfo> {
  if (cachedTransporter) return cachedTransporter;

  const isDev = process.env.NODE_ENV !== "production";

  // Option A: single URL (recommended if available)
  const smtpUrl = strEnv("SMTP_URL");
  if (smtpUrl) {
    cachedTransporter = nodemailer.createTransport(smtpUrl, {
      logger: boolEnv("SMTP_LOGGER", isDev),
      debug: boolEnv("SMTP_DEBUG", isDev),
    }) as Transporter<SMTPTransport.SentMessageInfo>;

    return cachedTransporter;
  }

  // Option B: classic host/port/user/pass
  const host = required("SMTP_HOST", process.env.SMTP_HOST);

  const portRaw = required("SMTP_PORT", process.env.SMTP_PORT);
  const portParsed = parseInt(portRaw, 10);
  const port = Number.isFinite(portParsed) ? portParsed : 587;

  const user = required("SMTP_USER", process.env.SMTP_USER);
  const pass = required("SMTP_PASS", process.env.SMTP_PASS);

  // If SMTP_SECURE is not set, infer from port (465 -> secure)
  const secure = boolEnv("SMTP_SECURE", port === 465);

  // Timeouts (ms) — important for serverless stability
  const connectionTimeout = numEnv("SMTP_CONNECTION_TIMEOUT", 10_000);
  const greetingTimeout = numEnv("SMTP_GREETING_TIMEOUT", 10_000);
  const socketTimeout = numEnv("SMTP_SOCKET_TIMEOUT", 20_000);

  // TLS options
  const rejectUnauthorized = boolEnv("SMTP_TLS_REJECT_UNAUTHORIZED", true);

  // Optional: enforce TLS on 587/STARTTLS (recommended)
  const requireTLS = boolEnv("SMTP_REQUIRE_TLS", false);

  const transportOptions: SMTPTransport.Options = {
    host,
    port,
    secure,
    auth: { user, pass },

    // Reliability
    connectionTimeout,
    greetingTimeout,
    socketTimeout,

    // STARTTLS / TLS
    requireTLS,
    tls: {
      rejectUnauthorized,
      servername: host, // SNI
    },

    // Debug only in dev
    logger: boolEnv("SMTP_LOGGER", isDev),
    debug: boolEnv("SMTP_DEBUG", isDev),
  };

  cachedTransporter = nodemailer.createTransport(
      transportOptions
  ) as Transporter<SMTPTransport.SentMessageInfo>;

  return cachedTransporter;
}

/**
 * Verifies SMTP transport once per warm instance.
 * Call this from route before sendMail (recommended).
 */
export async function verifyMailer(): Promise<void> {
  const transport = getMailer();
  if (!verifyPromise) {
    verifyPromise = transport.verify().then(
        () => undefined,
        (err) => {
          // Reset so next request can retry
          verifyPromise = null;
          throw err;
        }
    );
  }
  return verifyPromise;
}

/**
 * Convenience: get transporter that is already verified.
 */
export async function getMailerVerified(): Promise<
    Transporter<SMTPTransport.SentMessageInfo>
> {
  await verifyMailer();
  return getMailer();
}

export function getMailDefaults(): MailDefaults {
  const to = required("MAIL_TO", process.env.MAIL_TO);
  const from = required("SMTP_FROM", process.env.SMTP_FROM);

  // Soft warnings in prod to catch placeholders
  if (process.env.NODE_ENV === "production") {
    if (to.includes("example.com")) {
      console.warn("MAIL_TO looks like a placeholder (example.com).");
    }
    if (from.includes("example.com")) {
      console.warn("SMTP_FROM looks like a placeholder (example.com).");
    }
  }

  return { to, from };
}