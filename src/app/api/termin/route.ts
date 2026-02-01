import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getMailer, getMailDefaults } from "@/lib/mail/mail";
import { getEmailLogoAttachment, EMAIL_LOGO_CID } from "@/lib/mail/emailLogo";
import { renderOwnerMail, renderCustomerAutoReply } from "@/lib/mail/mailTemplates";
import { getClientIp, limitTermin, limitTerminDup } from "@/lib/ratelimit";

export const runtime = "nodejs";

const MAX_FILES = 10;

// In serverless: module-scope cache works per warm instance
let smtpVerified = false;

/** Prevent header injection & weird control chars (single-line fields) */
function clampSingleLine(v: unknown, max = 200) {
  if (typeof v !== "string") return "";
  return v
      .replace(/[\u0000\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, max)
      .trim();
}

/** For textarea-like content (multi-line ok) */
function clampMultiLine(v: unknown, max = 4000) {
  if (typeof v !== "string") return "";
  return v.replace(/\u0000/g, "").slice(0, max).trim();
}

function bytesEnv(name: string, fallback: number) {
  const raw = process.env[name];
  const n = raw ? Number(raw) : fallback;
  return Number.isFinite(n) ? n : fallback;
}

function extractEmail(contact: string): string | null {
  const m = contact.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return m ? m[0] : null;
}

function normalizeLocale(v: unknown): "de" | "en" | "ru" {
  const s = typeof v === "string" ? v.toLowerCase() : "de";
  if (s.startsWith("en")) return "en";
  if (s.startsWith("ru")) return "ru";
  return "de";
}

function devDetails(err: unknown) {
  if (process.env.NODE_ENV === "production") return undefined;
  if (err instanceof Error) return { message: err.message, stack: err.stack };
  return { message: String(err) };
}

function sha256(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function normalizeForFingerprint(s: string) {
  return s.trim().replace(/\s+/g, " ").slice(0, 600);
}

function retryAfterSeconds(reset: number | undefined) {
  if (!reset) return 60;
  const diffMs = reset - Date.now();
  const sec = Math.ceil(diffMs / 1000);
  return Math.min(Math.max(sec, 10), 3600);
}

function buildRateHeaders(rl: { limit: number; remaining: number; reset: number }) {
  // If limiter is disabled/no-op (limit=0), don't emit misleading headers
  if (!rl.limit || rl.limit <= 0) return undefined;

  return {
    "Retry-After": String(retryAfterSeconds(rl.reset)),
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "X-RateLimit-Reset": String(rl.reset),
  };
}

type SniffedImage = { mime: string; ext: string };

/**
 * Detect real image type by "magic bytes" (MIME spoofing protection).
 * Supports: PNG, JPEG, GIF, WebP, HEIC/HEIF.
 */
function sniffImage(buf: Buffer): SniffedImage | null {
  if (buf.length < 12) return null;

  // PNG
  if (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // GIF
  const g = buf.subarray(0, 6).toString("ascii");
  if (g === "GIF87a" || g === "GIF89a") return { mime: "image/gif", ext: "gif" };

  // WebP
  const riff = buf.subarray(0, 4).toString("ascii");
  const webp = buf.subarray(8, 12).toString("ascii");
  if (riff === "RIFF" && webp === "WEBP") return { mime: "image/webp", ext: "webp" };

  // HEIC/HEIF
  const ftyp = buf.subarray(4, 8).toString("ascii");
  const brand = buf.subarray(8, 12).toString("ascii");
  if (ftyp === "ftyp" && ["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand)) {
    return { mime: "image/heic", ext: "heic" };
  }

  return null;
}

function safeFilenameWithExt(original: string, fallbackBase: string, ext: string) {
  const base = (original || fallbackBase)
      .replace(/[^\w.\-()+\s]/g, "_")
      .trim()
      .slice(0, 80);

  // remove existing extension
  const cleaned = base.replace(/\.[a-z0-9]{1,5}$/i, "");
  const finalBase = cleaned || fallbackBase;

  return `${finalBase}.${ext}`;
}

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();

  try {
    // 1) Rate limit by IP
    const ip = getClientIp(req) || "unknown";
    const rl = await limitTermin(ip);

    if (!rl.success) {
      return NextResponse.json(
          { ok: false, error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut.", requestId },
          {
            status: 429,
            headers: buildRateHeaders(rl),
          }
      );
    }

    const form = await req.formData();

    // 2) Honeypot (bots fill it)
    const honeypot = clampSingleLine(form.get("company"), 120);
    if (honeypot) {
      // silent success
      return NextResponse.json({ ok: true, autoReply: false, requestId });
    }

    const name = clampSingleLine(form.get("name"), 120);
    const contact = clampSingleLine(form.get("contact"), 160);

    // Label (human readable) — comes from client as translated label
    const service = clampSingleLine(form.get("service"), 140);

    // Stable key (vip/lifestyle/...) — optional
    const serviceKey = clampSingleLine(form.get("serviceKey"), 40);

    const message = clampMultiLine(form.get("message"), 4000);
    const locale = normalizeLocale(form.get("locale"));

    if (!name || !contact || !service) {
      return NextResponse.json(
          { ok: false, error: "Bitte Name, Kontakt und Dienstleistung angeben.", requestId },
          { status: 400 }
      );
    }

    // 3) Anti-duplicate by fingerprint (tight window)
    // (include serviceKey too, but it’s optional)
    const fingerprint = sha256(
        [
          ip,
          normalizeForFingerprint(name),
          normalizeForFingerprint(contact),
          normalizeForFingerprint(service),
          normalizeForFingerprint(serviceKey || ""),
          normalizeForFingerprint(message),
        ].join("|")
    );

    const dup = await limitTerminDup(fingerprint);
    if (!dup.success) {
      return NextResponse.json(
          { ok: false, error: "Diese Anfrage wurde bereits gesendet. Bitte warten Sie kurz.", requestId },
          {
            status: 429,
            headers: {
              ...(buildRateHeaders(dup) ?? {}),
            },
          }
      );
    }

    // 4) Files (strict validation)
    const files = form.getAll("files");

    if (files.length > MAX_FILES) {
      return NextResponse.json(
          { ok: false, error: `Zu viele Dateien. Maximal ${MAX_FILES}.`, requestId },
          { status: 400 }
      );
    }

    const maxBytes = bytesEnv("UPLOAD_MAX_BYTES", 10 * 1024 * 1024); // total
    const maxFileBytes = bytesEnv("UPLOAD_MAX_FILE_BYTES", 5 * 1024 * 1024); // per file

    let totalBytes = 0;
    const photoAttachments: Array<{ filename: string; content: Buffer; contentType?: string }> = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (!(f instanceof File)) continue;

      if (f.size === 0) {
        return NextResponse.json({ ok: false, error: "Leere Datei ist nicht erlaubt.", requestId }, { status: 400 });
      }

      if (f.size > maxFileBytes) {
        return NextResponse.json(
            {
              ok: false,
              error: `Eine Datei ist zu groß. Max ${(maxFileBytes / (1024 * 1024)).toFixed(0)} MB pro Datei.`,
              requestId,
            },
            { status: 413 }
        );
      }

      const buf = Buffer.from(await f.arrayBuffer());

      // Magic bytes sniffing (do not trust f.type)
      const sniffed = sniffImage(buf);
      if (!sniffed) {
        return NextResponse.json(
            { ok: false, error: "Nur echte Bilddateien sind erlaubt (PNG/JPG/WebP/GIF/HEIC).", requestId },
            { status: 400 }
        );
      }

      totalBytes += buf.byteLength;
      if (totalBytes > maxBytes) {
        return NextResponse.json(
            {
              ok: false,
              error: `Dateien sind zu groß. Maximal ${(maxBytes / (1024 * 1024)).toFixed(0)} MB insgesamt.`,
              requestId,
            },
            { status: 413 }
        );
      }

      photoAttachments.push({
        filename: safeFilenameWithExt(f.name, `photo-${i + 1}`, sniffed.ext),
        content: buf,
        contentType: sniffed.mime,
      });
    }

    const transport = getMailer();
    const { to, from } = getMailDefaults();

    // 5) SMTP verify: cache per warm instance (keep robust)
    if (!smtpVerified) {
      await transport.verify();
      smtpVerified = true;
    }

    const customerEmail = extractEmail(contact);
    const createdAtISO = new Date().toISOString();

    const logo = getEmailLogoAttachment();
    const logoCid = logo ? EMAIL_LOGO_CID : null;

    // Owner email (wife)
    const owner = renderOwnerMail({
      name,
      contact,
      service,
      serviceKey: serviceKey || undefined,
      message,
      locale,
      attachmentCount: photoAttachments.length,
      createdAtISO,
      customerEmail,
      requestId,
      ip, // если не хочешь IP в письме — убери эту строку и параметр в mailTemplates
      logoCid,
    });

    // Subject: include requestId for support/debug (short)
    const subject = `AURUM — Termin: ${name} (${service}) [${requestId.slice(0, 8)}]`;

    await transport.sendMail({
      from,
      to,
      replyTo: customerEmail ?? undefined,
      subject,
      text: owner.text,
      html: owner.html,
      attachments: [...(logo ? [logo] : []), ...photoAttachments],
    });

    // Auto reply
    if (customerEmail) {
      const reply = renderCustomerAutoReply({
        locale,
        name,
        brandMailTo: to,
        logoCid,
      });

      await transport.sendMail({
        from,
        to: customerEmail,
        subject: reply.subject,
        text: reply.text,
        html: reply.html,
        attachments: logo ? [logo] : undefined,
      });
    }

    return NextResponse.json({ ok: true, autoReply: Boolean(customerEmail), requestId });
  } catch (e) {
    smtpVerified = false;

    // Do not log PII — only requestId + error
    console.error("API /api/termin error:", { requestId, err: String(e) });

    return NextResponse.json(
        { ok: false, error: "Senden fehlgeschlagen.", requestId, details: devDetails(e) },
        { status: 500 }
    );
  }
}