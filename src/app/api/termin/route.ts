import { NextResponse } from "next/server";
import { getMailer, getMailDefaults } from "../lib/mail";

const MAX_FILES = 10;

function clampString(v: unknown, max = 2000) {
  if (typeof v !== "string") return "";
  return v.slice(0, max).trim();
}

function bytesEnv(name: string, fallback: number) {
  const raw = process.env[name];
  const n = raw ? Number(raw) : fallback;
  return Number.isFinite(n) ? n : fallback;
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();

    const name = clampString(form.get("name"), 120);
    const contact = clampString(form.get("contact"), 120);
    const service = clampString(form.get("service"), 120);
    const message = clampString(form.get("message"), 4000);

    if (!name || !contact || !service) {
      return NextResponse.json(
          { ok: false, error: "Bitte Name, Kontakt und Dienstleistung angeben." },
          { status: 400 }
      );
    }

    const files = form.getAll("photos");
    const maxBytes = bytesEnv("UPLOAD_MAX_BYTES", 10 * 1024 * 1024);

    // Собираем вложения (с ограничениями)
    let totalBytes = 0;
    const attachments: Array<{ filename: string; content: Buffer; contentType?: string }> = [];

    for (let i = 0; i < Math.min(files.length, MAX_FILES); i++) {
      const f = files[i];
      if (!(f instanceof File)) continue;

      const arrayBuffer = await f.arrayBuffer();
      const buf = Buffer.from(arrayBuffer);

      totalBytes += buf.byteLength;
      if (totalBytes > maxBytes) {
        return NextResponse.json(
            {
              ok: false,
              error: `Dateien sind zu groß. Maximal ${(maxBytes / (1024 * 1024)).toFixed(0)} MB insgesamt.`,
            },
            { status: 413 }
        );
      }

      attachments.push({
        filename: f.name || `photo-${i + 1}.jpg`,
        content: buf,
        contentType: f.type || undefined,
      });
    }

    const transport = getMailer();
    const { to, from } = getMailDefaults();

    const subject = `AURUM — Termin anfragen: ${name} (${service})`;

    const text = [
      "Neue Anfrage über die Website",
      "--------------------------------",
      `Name: ${name}`,
      `Kontakt: ${contact}`,
      `Dienstleistung: ${service}`,
      "",
      "Nachricht:",
      message || "(keine Nachricht)",
      "",
      `Fotos: ${attachments.length} Datei(en) angehängt.`,
    ].join("\n");

    await transport.sendMail({
      from,
      to,
      replyTo: contact.includes("@") ? contact : undefined,
      subject,
      text,
      attachments,
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json(
        { ok: false, error: "Senden fehlgeschlagen. Bitte später erneut versuchen." },
        { status: 500 }
    );
  }
}
