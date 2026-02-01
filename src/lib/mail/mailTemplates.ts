type Locale = "de" | "en" | "ru";

function esc(s: string) {
  return s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
}

function nl2br(s: string) {
  return esc(s).replaceAll("\n", "<br/>");
}

function fmtDateISO(iso: string) {
  try {
    return new Date(iso).toISOString().replace("T", " ").slice(0, 16) + " UTC";
  } catch {
    return iso;
  }
}

function brandHead(title: string, subtitle?: string, logoCid?: string) {
  const logoBlock = logoCid
      ? `
      <img
        src="cid:${esc(logoCid)}"
        alt="AURUM"
        width="44"
        height="44"
        style="display:block; width:44px; height:44px; border-radius:14px;"
      />
    `
      : `
      <div style="width:44px; height:44px; border-radius:14px; border:1px solid rgba(212,175,55,0.35); display:flex; align-items:center; justify-content:center;">
        <span style="color:#D4AF37; font-family:Georgia, 'Times New Roman', serif; font-weight:700; letter-spacing:0.14em;">A</span>
      </div>
    `;

  return `
  <div style="padding:28px 28px 18px; background:#0A0A0A;">
    <div style="max-width:680px; margin:0 auto;">
      <div style="display:flex; align-items:center; gap:14px;">
        ${logoBlock}
        <div>
          <div style="font-family:Georgia, 'Times New Roman', serif; font-size:18px; letter-spacing:0.22em; color:#F9E27D; font-weight:700;">
            AURUM
          </div>
          <div style="font-family:Arial, Helvetica, sans-serif; font-size:12px; letter-spacing:0.22em; text-transform:uppercase; color:rgba(224,224,224,0.75);">
            Der Goldstandard der Sauberkeit
          </div>
        </div>
      </div>

      <div style="margin-top:18px; height:1px; background:linear-gradient(90deg, transparent, rgba(212,175,55,0.55), transparent);"></div>

      <h1 style="margin:18px 0 0; font-family:Georgia, 'Times New Roman', serif; font-size:22px; color:#EDEDED; letter-spacing:0.06em;">
        ${esc(title)}
      </h1>
      ${
      subtitle
          ? `<p style="margin:10px 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; color:rgba(224,224,224,0.78); line-height:1.7;">
              ${esc(subtitle)}
            </p>`
          : ""
  }
    </div>
  </div>
  `;
}

function brandFooter(locale: Locale) {
  const legal =
      locale === "en"
          ? "Legal: Imprint & Privacy Policy are available on the website."
          : locale === "ru"
              ? "Юридическая информация: Impressum и Datenschutz доступны на сайте."
              : "Rechtliches: Impressum & Datenschutz finden Sie auf der Website.";

  return `
  <div style="padding:18px 28px 28px; background:#0A0A0A;">
    <div style="max-width:680px; margin:0 auto; color:rgba(224,224,224,0.55); font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:1.6;">
      <div style="margin-top:10px; height:1px; background:linear-gradient(90deg, transparent, rgba(212,175,55,0.35), transparent);"></div>
      <p style="margin:14px 0 0;">${esc(legal)}</p>
      <p style="margin:10px 0 0;">
        AURUM — Exklusive Reinigungsdienste by Aurika Makukha
      </p>
    </div>
  </div>
  `;
}

function card(label: string, valueHtml: string) {
  return `
  <div style="border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:16px; background:rgba(255,255,255,0.02);">
    <div style="font-family:Arial, Helvetica, sans-serif; font-size:11px; letter-spacing:0.26em; text-transform:uppercase; color:rgba(224,224,224,0.60);">
      ${esc(label)}
    </div>
    <div style="margin-top:8px; font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
      ${valueHtml}
    </div>
  </div>
  `;
}

function primaryButton(href: string, label: string) {
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;">
    <tr>
      <td style="border-radius:14px; background:linear-gradient(90deg,#D4AF37,#F9E27D);">
        <a href="${esc(href)}"
           style="display:inline-block; padding:12px 18px; font-family:Arial, Helvetica, sans-serif; font-size:12px; letter-spacing:0.22em; text-transform:uppercase; color:#0A0A0A; text-decoration:none; border-radius:14px; font-weight:700;">
          ${esc(label)}
        </a>
      </td>
    </tr>
  </table>
  `;
}

function secondaryButton(href: string, label: string) {
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;">
    <tr>
      <td style="border-radius:14px; border:1px solid rgba(212,175,55,0.35); background:rgba(0,0,0,0.25);">
        <a href="${esc(href)}"
           style="display:inline-block; padding:12px 18px; font-family:Arial, Helvetica, sans-serif; font-size:12px; letter-spacing:0.22em; text-transform:uppercase; color:#F9E27D; text-decoration:none; border-radius:14px; font-weight:700;">
          ${esc(label)}
        </a>
      </td>
    </tr>
  </table>
  `;
}

function compactTable(rows: Array<{ k: string; v: string }>) {
  const cells = rows
      .map(
          (r) => `
      <tr>
        <td style="padding:10px 12px; border-bottom:1px solid rgba(212,175,55,0.14); color:rgba(224,224,224,0.65); font-family:Arial, Helvetica, sans-serif; font-size:11px; letter-spacing:0.18em; text-transform:uppercase; width:160px;">
          ${esc(r.k)}
        </td>
        <td style="padding:10px 12px; border-bottom:1px solid rgba(212,175,55,0.14); color:#E0E0E0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:1.6;">
          ${r.v}
        </td>
      </tr>
    `
      )
      .join("");

  return `
  <div style="border:1px solid rgba(212,175,55,0.20); border-radius:18px; overflow:hidden; background:rgba(255,255,255,0.02);">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; border-collapse:collapse;">
      ${cells}
      <tr>
        <td style="padding:10px 12px; color:rgba(224,224,224,0.55); font-family:Arial, Helvetica, sans-serif; font-size:11px; letter-spacing:0.18em; text-transform:uppercase;">
          &nbsp;
        </td>
        <td style="padding:10px 12px; color:rgba(224,224,224,0.55); font-family:Arial, Helvetica, sans-serif; font-size:12px;">
          <span style="opacity:0.9;">AURUM</span>
        </td>
      </tr>
    </table>
  </div>
  `;
}

/** MAIL TO OWNER (wife) */
export function renderOwnerMail(params: {
  name: string;
  contact: string;
  service: string;
  message: string;
  locale: Locale;
  attachmentCount: number;
  createdAtISO: string;
  customerEmail?: string | null;
}) {
  const {
    name,
    contact,
    service,
    message,
    locale,
    attachmentCount,
    createdAtISO,
    customerEmail,
  } = params;

  const title =
      locale === "en"
          ? "New request via website"
          : locale === "ru"
              ? "Новая заявка с сайта"
              : "Neue Anfrage über die Website";

  const sub =
      locale === "en"
          ? "A concise overview and the message — ready to reply."
          : locale === "ru"
              ? "Краткая сводка и сообщение — можно сразу ответить."
              : "Kurzübersicht und Nachricht — bereit zum Antworten.";

  const replyHref = customerEmail
      ? `mailto:${customerEmail}?subject=${encodeURIComponent(
          "AURUM — Re: Ihre Anfrage"
      )}`
      : "";

  const replyLabel =
      locale === "en"
          ? "Reply to customer"
          : locale === "ru"
              ? "Ответить клиенту"
              : "Kunden antworten";

  const table = compactTable([
    {
      k: locale === "ru" ? "Услуга" : locale === "en" ? "Service" : "Dienstleistung",
      v: esc(service),
    },
    {
      k: locale === "ru" ? "Контакт" : locale === "en" ? "Contact" : "Kontakt",
      v: customerEmail
          ? `<a href="mailto:${esc(customerEmail)}" style="color:#F9E27D; text-decoration:none;">${esc(
              contact
          )}</a>`
          : esc(contact),
    },
    {
      k: locale === "ru" ? "Время" : locale === "en" ? "Time" : "Zeit",
      v: esc(fmtDateISO(createdAtISO)),
    },
  ]);

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0; padding:0; background:#000;">
      ${brandHead(title, sub, "aurumlogo@aurum")}
      <div style="padding:18px 28px; background:#0A0A0A;">
        <div style="max-width:680px; margin:0 auto; display:grid; gap:12px;">
          ${card(locale === "ru" ? "Имя" : locale === "en" ? "Name" : "Name", `<strong>${esc(name)}</strong>`)}
          ${table}
          ${card(
      locale === "ru" ? "Сообщение" : locale === "en" ? "Message" : "Nachricht",
      message ? nl2br(message) : `<span style="opacity:0.7;">(keine Nachricht)</span>`
  )}
          ${card(
      locale === "ru" ? "Фото" : locale === "en" ? "Photos" : "Fotos",
      `<strong>${attachmentCount}</strong> Datei(en) angehängt.`
  )}
        </div>

        ${
      customerEmail
          ? `<div style="max-width:680px; margin:16px auto 0; display:flex; gap:10px; flex-wrap:wrap;">
                ${primaryButton(replyHref, replyLabel)}
                ${secondaryButton(`mailto:${customerEmail}`, locale === "en" ? "Open mail" : locale === "ru" ? "Открыть почту" : "E-Mail öffnen")}
              </div>`
          : ""
  }

        <div style="max-width:680px; margin:14px auto 0;">
          <div style="border:1px solid rgba(212,175,55,0.18); border-radius:18px; padding:12px 14px; background:rgba(0,0,0,0.35);">
            <div style="font-family:Arial, Helvetica, sans-serif; font-size:12px; color:rgba(224,224,224,0.78); line-height:1.6;">
              <strong style="color:#F9E27D;">Tip:</strong>
              Reply-To ist bereits auf den Kunden gesetzt (falls eine E-Mail-Adresse angegeben wurde).
            </div>
          </div>
        </div>
      </div>
      ${brandFooter(locale)}
    </body>
  </html>
  `.trim();

  const text = [
    "Neue Anfrage über die Website",
    "--------------------------------",
    `Name: ${name}`,
    `Kontakt: ${contact}`,
    `Dienstleistung: ${service}`,
    `Sprache: ${locale}`,
    "",
    "Nachricht:",
    message || "(keine Nachricht)",
    "",
    `Fotos: ${attachmentCount} Datei(en) angehängt.`,
    `Zeit: ${createdAtISO}`,
  ].join("\n");

  return { html, text };
}

/** AUTO-REPLY TO CUSTOMER (premium tone, Variant B) */
export function renderCustomerAutoReply(params: {
  locale: Locale;
  name: string;
  brandMailTo: string; // MAIL_TO (wife)
}) {
  const { locale, name, brandMailTo } = params;

  const replyHref = `mailto:${brandMailTo}?subject=${encodeURIComponent(
      "AURUM — Ergänzende Details / Additional details"
  )}`;

  if (locale === "ru") {
    const subject = "Спасибо — ваша заявка в AURUM получена";
    const title = "Спасибо — ваша заявка получена";
    const subtitle = "Мы ответим лично по e-mail в течение 24 часов.";

    const text =
        "Здравствуйте!\n\n" +
        "Спасибо за доверие к AURUM — ваша заявка успешно получена.\n\n" +
        "Мы внимательно изучим детали и свяжемся с вами лично по e-mail в течение ближайших 24 часов, " +
        "чтобы спокойно согласовать формат сервиса. Дискретность, внимание к деталям и безупречный результат — " +
        "основа нашего подхода.\n\n" +
        "Ваши данные и файлы обрабатываются строго конфиденциально.\n\n" +
        "С уважением,\n" +
        "Аурика Макуха\n" +
        "AURUM — Золотой стандарт чистоты";

    const html = `
    <!doctype html>
    <html>
      <body style="margin:0; padding:0; background:#000;">
        ${brandHead(title, subtitle, "aurumlogo@aurum")}
        <div style="padding:18px 28px; background:#0A0A0A;">
          <div style="max-width:680px; margin:0 auto; font-family:Arial, Helvetica, sans-serif; color:#E0E0E0; line-height:1.75;">
            <p style="margin:0;">Здравствуйте!</p>

            <p style="margin:12px 0 0; opacity:0.92;">
              Спасибо за доверие к <span style="color:#F9E27D; font-weight:700;">AURUM</span> — ваша заявка успешно получена.
            </p>

            <p style="margin:12px 0 0; opacity:0.85;">
              Мы внимательно изучим детали и свяжемся с вами лично по e-mail в течение ближайших <strong>24 часов</strong>,
              чтобы спокойно согласовать формат сервиса. Дискретность, внимание к деталям и безупречный результат —
              основа нашего подхода.
            </p>

            <p style="margin:12px 0 0; opacity:0.80;">
              Ваши данные и файлы обрабатываются строго конфиденциально.
            </p>

            <div style="margin-top:18px; display:flex; gap:10px; flex-wrap:wrap;">
              ${primaryButton(replyHref, "Добавить детали")}
              ${secondaryButton(`mailto:${brandMailTo}`, "E-mail")}
            </div>

            <div style="margin-top:18px; border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:14px 16px; background:rgba(0,0,0,0.35);">
              <div style="font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
                <div style="opacity:0.9;">С уважением,</div>
                <div style="margin-top:6px; font-weight:700; color:#F9E27D;">Аурика Макуха</div>
                <div style="margin-top:6px; font-family:Georgia, 'Times New Roman', serif; color:#F9E27D; letter-spacing:0.06em;">
                  AURUM — Золотой стандарт чистоты
                </div>
              </div>
            </div>
          </div>
        </div>
        ${brandFooter(locale)}
      </body>
    </html>
    `.trim();

    return { subject, html, text };
  }

  if (locale === "en") {
    const subject = "Thank you — your AURUM request has been received";
    const title = "Thank you — your request has been received";
    const subtitle = "Aurika will reply personally within the next 24 hours.";

    const text =
        "Dear Sir or Madam,\n\n" +
        "Thank you for choosing AURUM — we have safely received your request.\n\n" +
        "We will review the details carefully and reply personally by email within the next 24 hours " +
        "to align on the best approach for your home. Discretion, precision and premium results " +
        "are always at the core of our work.\n\n" +
        "All information and files you shared are handled in strict confidence.\n\n" +
        "Kind regards,\n" +
        "Aurika Makukha\n" +
        "AURUM — The Gold Standard of Cleanliness";

    const html = `
    <!doctype html>
    <html>
      <body style="margin:0; padding:0; background:#000;">
        ${brandHead(title, subtitle, "aurumlogo@aurum")}
        <div style="padding:18px 28px; background:#0A0A0A;">
          <div style="max-width:680px; margin:0 auto; font-family:Arial, Helvetica, sans-serif; color:#E0E0E0; line-height:1.75;">
            <p style="margin:0;">Dear Sir or Madam,</p>

            <p style="margin:12px 0 0; opacity:0.92;">
              Thank you for choosing <span style="color:#F9E27D; font-weight:700;">AURUM</span> — we have safely received your request.
            </p>

            <p style="margin:12px 0 0; opacity:0.85;">
              We will review the details carefully and reply personally by email within the next <strong>24 hours</strong>
              to align on the best approach for your home. Discretion, precision and premium results are always at the core of our work.
            </p>

            <p style="margin:12px 0 0; opacity:0.80;">
              All information and files you shared are handled in strict confidence.
            </p>

            <div style="margin-top:18px; display:flex; gap:10px; flex-wrap:wrap;">
              ${primaryButton(replyHref, "Add details")}
              ${secondaryButton(`mailto:${brandMailTo}`, "Email")}
            </div>

            <div style="margin-top:18px; border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:14px 16px; background:rgba(0,0,0,0.35);">
              <div style="font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
                <div style="opacity:0.9;">Kind regards,</div>
                <div style="margin-top:6px; font-weight:700; color:#F9E27D;">Aurika Makukha</div>
                <div style="margin-top:6px; font-family:Georgia, 'Times New Roman', serif; color:#F9E27D; letter-spacing:0.06em;">
                  AURUM — The Gold Standard of Cleanliness
                </div>
              </div>
            </div>
          </div>
        </div>
        ${brandFooter(locale)}
      </body>
    </html>
    `.trim();

    return { subject, html, text };
  }

  // DE (default)
  const subject = "Vielen Dank — Ihre Anfrage bei AURUM ist eingegangen";
  const title = "Vielen Dank — Ihre Anfrage ist eingegangen";
  const subtitle = "Wir melden uns persönlich innerhalb von 24 Stunden.";

  const text =
      "Sehr geehrte Damen und Herren,\n\n" +
      "vielen Dank für Ihr Vertrauen in AURUM — Ihre Anfrage ist sicher bei uns eingegangen.\n\n" +
      "Wir prüfen Ihre Angaben sorgfältig und melden uns innerhalb der nächsten 24 Stunden persönlich per E-Mail, " +
      "um die Details in Ruhe abzustimmen. Diskretion, Werterhalt und Präzision stehen dabei stets im Mittelpunkt.\n\n" +
      "Alle Daten und hochgeladenen Dateien behandeln wir selbstverständlich streng vertraulich.\n\n" +
      "Mit freundlichen Grüßen\n" +
      "Aurika Makukha\n" +
      "AURUM — Der Goldstandard der Sauberkeit";

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0; padding:0; background:#000;">
      ${brandHead(title, subtitle, "aurumlogo@aurum")}
      <div style="padding:18px 28px; background:#0A0A0A;">
        <div style="max-width:680px; margin:0 auto; font-family:Arial, Helvetica, sans-serif; color:#E0E0E0; line-height:1.75;">
          <p style="margin:0;">Sehr geehrte Damen und Herren,</p>

          <p style="margin:12px 0 0; opacity:0.92;">
            vielen Dank für Ihr Vertrauen in <span style="color:#F9E27D; font-weight:700;">AURUM</span> — Ihre Anfrage ist sicher bei uns eingegangen.
          </p>

          <p style="margin:12px 0 0; opacity:0.85;">
            Wir prüfen Ihre Angaben sorgfältig und melden uns innerhalb der nächsten <strong>24 Stunden</strong> persönlich per E-Mail,
            um die Details in Ruhe abzustimmen. Diskretion, Werterhalt und Präzision stehen dabei stets im Mittelpunkt.
          </p>

          <p style="margin:12px 0 0; opacity:0.80;">
            Alle Daten und hochgeladenen Dateien behandeln wir selbstverständlich streng vertraulich.
          </p>

          <div style="margin-top:18px; display:flex; gap:10px; flex-wrap:wrap;">
            ${primaryButton(replyHref, "Details ergänzen")}
            ${secondaryButton(`mailto:${brandMailTo}`, "E-Mail")}
          </div>

          <div style="margin-top:18px; border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:14px 16px; background:rgba(0,0,0,0.35);">
            <div style="font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
              <div style="opacity:0.9;">Mit freundlichen Grüßen</div>
              <div style="margin-top:6px; font-weight:700; color:#F9E27D;">Aurika Makukha</div>
              <div style="margin-top:6px; font-family:Georgia, 'Times New Roman', serif; color:#F9E27D; letter-spacing:0.06em;">
                AURUM — Der Goldstandard der Sauberkeit
              </div>
            </div>
          </div>
        </div>
      </div>
      ${brandFooter(locale)}
    </body>
  </html>
  `.trim();

  return { subject, html, text };
}