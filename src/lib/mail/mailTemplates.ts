import { EMAIL_LOGO_CID } from "@/lib/mail/emailLogo";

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

function fmtDate(iso: string, locale: Locale) {
  try {
    const dt = new Date(iso);
    const loc = locale === "ru" ? "ru-RU" : locale === "en" ? "en-GB" : "de-DE";
    return dt.toLocaleString(loc, {
      timeZone: "Europe/Berlin",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/**
 * Header (table-based; Outlook-safe)
 * Fix: subtitle row MUST span both columns (colspan=2),
 * otherwise some clients (Outlook/Gmail variants) will render it in the logo column (~52px),
 * which makes text look like a vertical column.
 */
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
      <div style="width:44px; height:44px; border-radius:14px; border:1px solid #D4AF37; display:flex; align-items:center; justify-content:center;">
        <span style="color:#D4AF37; font-family:Georgia, 'Times New Roman', serif; font-weight:700; letter-spacing:0.14em;">A</span>
      </div>
    `;

  // ✅ FIX: colspan="2" + width:100% so subtitle uses the full table width
  const subtitleHtml = subtitle
      ? `
      <tr>
        <td colspan="2" style="padding-top:10px; width:100%;">
          <div style="
            font-family:Arial, Helvetica, sans-serif;
            font-size:14px;
            color:#CFCFCF;
            color:rgba(224,224,224,0.78);
            line-height:1.7;
            width:100%;
            mso-line-height-rule:exactly;
            word-break:normal;
            overflow-wrap:break-word;
          ">
            ${esc(subtitle)}
          </div>
        </td>
      </tr>
    `
      : "";

  return `
  <div style="background:#0A0A0A;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; background:#0A0A0A;">
      <tr>
        <td style="padding:28px 18px 18px;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="max-width:680px; width:100%; margin:0 auto;">
            <tr>
              <td style="vertical-align:middle; width:52px;">
                ${logoBlock}
              </td>
              <td style="vertical-align:middle;">
                <div style="font-family:Georgia, 'Times New Roman', serif; font-size:18px; letter-spacing:0.22em; color:#F9E27D; font-weight:700;">
                  AURUM
                </div>
                <div style="font-family:Arial, Helvetica, sans-serif; font-size:12px; letter-spacing:0.22em; text-transform:uppercase; color:#CFCFCF; color:rgba(224,224,224,0.75);">
                  Der Goldstandard der Sauberkeit
                </div>
              </td>
            </tr>

            <tr>
              <td colspan="2" style="padding-top:18px;">
                <div style="height:1px; background:#D4AF37; opacity:0.55;"></div>
              </td>
            </tr>

            <tr>
              <td colspan="2" style="padding-top:18px;">
                <div style="font-family:Georgia, 'Times New Roman', serif; font-size:22px; color:#EDEDED; letter-spacing:0.06em;">
                  ${esc(title)}
                </div>
              </td>
            </tr>

            ${subtitleHtml}
          </table>
        </td>
      </tr>
    </table>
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
  <div style="background:#0A0A0A;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; background:#0A0A0A;">
      <tr>
        <td style="padding:18px 18px 28px;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="max-width:680px; width:100%; margin:0 auto;">
            <tr>
              <td>
                <div style="height:1px; background:#D4AF37; opacity:0.35;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding-top:14px; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:1.6; color:#AAAAAA; color:rgba(224,224,224,0.55);">
                ${esc(legal)}
              </td>
            </tr>
            <tr>
              <td style="padding-top:10px; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:1.6; color:#AAAAAA; color:rgba(224,224,224,0.55);">
                AURUM — Exklusive Reinigungsdienste by Aurika Makukha
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>
  `;
}

function card(label: string, valueHtml: string) {
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; border-collapse:separate;">
    <tr>
      <td style="border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:16px; background:#111111; background:rgba(255,255,255,0.02);">
        <div style="font-family:Arial, Helvetica, sans-serif; font-size:11px; letter-spacing:0.26em; text-transform:uppercase; color:#BDBDBD; color:rgba(224,224,224,0.60);">
          ${esc(label)}
        </div>
        <div style="margin-top:8px; font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
          ${valueHtml}
        </div>
      </td>
    </tr>
  </table>
  `;
}

function primaryButton(href: string, label: string) {
  return `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;">
    <tr>
      <td style="border-radius:14px; background-color:#D4AF37; background:linear-gradient(90deg,#D4AF37,#F9E27D);">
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
      <td style="border-radius:14px; border:1px solid rgba(212,175,55,0.35); background:#111111; background:rgba(0,0,0,0.25);">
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
      .filter((r) => r.v != null && String(r.v).trim().length > 0)
      .map(
          (r) => `
      <tr>
        <td style="padding:10px 12px; border-bottom:1px solid rgba(212,175,55,0.14); color:#BDBDBD; color:rgba(224,224,224,0.65); font-family:Arial, Helvetica, sans-serif; font-size:11px; letter-spacing:0.18em; text-transform:uppercase; width:160px;">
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
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; border:1px solid rgba(212,175,55,0.20); border-radius:18px; overflow:hidden; background:#111111; background:rgba(255,255,255,0.02); border-collapse:separate;">
    ${cells}
    <tr>
      <td style="padding:10px 12px; color:#AAAAAA; color:rgba(224,224,224,0.55); font-family:Arial, Helvetica, sans-serif; font-size:11px; letter-spacing:0.18em; text-transform:uppercase;">
        &nbsp;
      </td>
      <td style="padding:10px 12px; color:#AAAAAA; color:rgba(224,224,224,0.55); font-family:Arial, Helvetica, sans-serif; font-size:12px;">
        <span style="opacity:0.9;">AURUM</span>
      </td>
    </tr>
  </table>
  `;
}

function tipBody(locale: Locale) {
  return locale === "en"
      ? "Reply-To is already set to the customer (if an email address was provided)."
      : locale === "ru"
          ? "Reply-To уже установлен на клиента (если был указан e-mail)."
          : "Reply-To ist bereits auf den Kunden gesetzt (falls eine E-Mail-Adresse angegeben wurde).";
}

function greetingCustomer(locale: Locale, name: string) {
  const safe = name ? esc(name) : "";
  if (locale === "ru") return safe ? `Здравствуйте, ${safe}!` : "Здравствуйте!";
  if (locale === "en") return safe ? `Hello ${safe},` : "Hello,";
  return safe ? `Guten Tag ${safe},` : "Guten Tag,";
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

  serviceKey?: string;
  requestId?: string;
  ip?: string;

  logoCid?: string | null;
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
    logoCid,
    serviceKey,
    requestId,
    ip,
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

  const replySubject =
      locale === "en"
          ? "AURUM — Re: Your request"
          : locale === "ru"
              ? "AURUM — Ответ по заявке"
              : "AURUM — Re: Ihre Anfrage";

  const replyHref = customerEmail ? `mailto:${customerEmail}?subject=${encodeURIComponent(replySubject)}` : "";
  const replyLabel = locale === "en" ? "Reply to customer" : locale === "ru" ? "Ответить клиенту" : "Kunden antworten";

  const serviceLabel = locale === "ru" ? "Услуга" : locale === "en" ? "Service" : "Dienstleistung";
  const contactLabel = locale === "ru" ? "Контакт" : locale === "en" ? "Contact" : "Kontakt";
  const timeLabel = locale === "ru" ? "Время" : locale === "en" ? "Time" : "Zeit";
  const keyLabel = locale === "ru" ? "Service key" : locale === "en" ? "Service key" : "Service-Key";
  const ridLabel = locale === "ru" ? "Request ID" : locale === "en" ? "Request ID" : "Request-ID";
  const ipLabel = locale === "ru" ? "IP" : "IP";

  const table = compactTable([
    { k: serviceLabel, v: esc(service) },
    {
      k: contactLabel,
      v: customerEmail
          ? `<a href="mailto:${esc(customerEmail)}" style="color:#F9E27D; text-decoration:none;">${esc(contact)}</a>`
          : esc(contact),
    },
    { k: timeLabel, v: esc(fmtDate(createdAtISO, locale)) },

    ...(serviceKey ? [{ k: keyLabel, v: `<code style="color:#F9E27D;">${esc(serviceKey)}</code>` }] : []),
    ...(requestId ? [{ k: ridLabel, v: `<code style="color:#F9E27D;">${esc(requestId)}</code>` }] : []),
    ...(ip ? [{ k: ipLabel, v: `<code style="color:#F9E27D;">${esc(ip)}</code>` }] : []),
  ]);

  const photosLine =
      locale === "en"
          ? `<strong>${attachmentCount}</strong> file(s) attached.`
          : locale === "ru"
              ? `<strong>${attachmentCount}</strong> файл(ов) прикреплено.`
              : `<strong>${attachmentCount}</strong> Datei(en) angehängt.`;

  const noMessage = locale === "en" ? "(no message)" : locale === "ru" ? "(без сообщения)" : "(keine Nachricht)";

  const nameLabel = locale === "ru" ? "Имя" : locale === "en" ? "Name" : "Name";
  const msgLabel = locale === "ru" ? "Сообщение" : locale === "en" ? "Message" : "Nachricht";
  const photosLabel = locale === "ru" ? "Фото" : locale === "en" ? "Photos" : "Fotos";

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0; padding:0; background:#000;">
      ${brandHead(title, sub, logoCid ?? EMAIL_LOGO_CID)}
      <div style="background:#0A0A0A;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; background:#0A0A0A;">
          <tr>
            <td style="padding:18px 18px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="max-width:680px; width:100%; margin:0 auto;">
                <tr><td style="padding-bottom:12px;">${card(nameLabel, `<strong>${esc(name)}</strong>`)}</td></tr>
                <tr><td style="padding-bottom:12px;">${table}</td></tr>
                <tr><td style="padding-bottom:12px;">${card(msgLabel, message ? nl2br(message) : `<span style="opacity:0.7;">${esc(noMessage)}</span>`)}</td></tr>
                <tr><td>${card(photosLabel, photosLine)}</td></tr>

                ${
      customerEmail
          ? `<tr>
                        <td style="padding-top:16px;">
                          <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                              <td style="padding-right:10px;">${primaryButton(replyHref, replyLabel)}</td>
                              <td>${secondaryButton(
              `mailto:${customerEmail}`,
              locale === "en" ? "Open mail" : locale === "ru" ? "Открыть почту" : "E-Mail öffnen"
          )}</td>
                            </tr>
                          </table>
                        </td>
                      </tr>`
          : ""
  }

                <tr>
                  <td style="padding-top:14px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%;">
                      <tr>
                        <td style="border:1px solid rgba(212,175,55,0.18); border-radius:18px; padding:12px 14px; background:#111111; background:rgba(0,0,0,0.35);">
                          <div style="font-family:Arial, Helvetica, sans-serif; font-size:12px; color:#CFCFCF; color:rgba(224,224,224,0.78); line-height:1.6;">
                            <strong style="color:#F9E27D;">Tip:</strong> ${esc(tipBody(locale))}
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </div>
      ${brandFooter(locale)}
    </body>
  </html>
  `.trim();

  const text = [
    locale === "en" ? "New request via website" : locale === "ru" ? "Новая заявка с сайта" : "Neue Anfrage über die Website",
    "--------------------------------",
    `${nameLabel}: ${name}`,
    `${contactLabel}: ${contact}`,
    `${serviceLabel}: ${service}`,
    `Sprache: ${locale}`,
    serviceKey ? `serviceKey: ${serviceKey}` : "",
    requestId ? `requestId: ${requestId}` : "",
    ip ? `ip: ${ip}` : "",
    "",
    `${msgLabel}:`,
    message || noMessage,
    "",
    `${photosLabel}: ${attachmentCount}`,
    `${timeLabel}: ${fmtDate(createdAtISO, locale)}`,
  ]
      .filter(Boolean)
      .join("\n");

  return { html, text };
}

/** AUTO-REPLY TO CUSTOMER (premium tone) */
export function renderCustomerAutoReply(params: {
  locale: Locale;
  name: string;
  brandMailTo: string;
  logoCid?: string | null;
}) {
  const { locale, name, brandMailTo, logoCid } = params;

  const replyHref = `mailto:${brandMailTo}?subject=${encodeURIComponent(
      locale === "en"
          ? "AURUM — Additional details"
          : locale === "ru"
              ? "AURUM — Дополнительные детали"
              : "AURUM — Ergänzende Details"
  )}`;

  if (locale === "ru") {
    const subject = "Спасибо — ваша заявка в AURUM получена";
    const title = "Спасибо — ваша заявка получена";
    const subtitle = "Мы ответим лично по e-mail в течение 24 часов.";

    const text =
        (name ? `Здравствуйте, ${name}!\n\n` : "Здравствуйте!\n\n") +
        "Спасибо за доверие к AURUM — ваша заявка успешно получена.\n\n" +
        "Мы внимательно изучим детали и свяжемся с вами лично по e-mail в течение ближайших 24 часов, " +
        "чтобы спокойно согласовать формат сервиса.\n\n" +
        "Ваши данные и файлы обрабатываются строго конфиденциально.\n\n" +
        "С уважением,\n" +
        "Аурика Макуха\n" +
        "AURUM — Золотой стандарт чистоты";

    const html = `
    <!doctype html>
    <html>
      <body style="margin:0; padding:0; background:#000;">
        ${brandHead(title, subtitle, logoCid ?? EMAIL_LOGO_CID)}
        <div style="background:#0A0A0A;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; background:#0A0A0A;">
            <tr>
              <td style="padding:18px 18px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="max-width:680px; width:100%; margin:0 auto;">
                  <tr><td style="font-family:Arial, Helvetica, sans-serif; color:#E0E0E0; line-height:1.75;">
                    <p style="margin:0;">${greetingCustomer(locale, name)}</p>
                    <p style="margin:12px 0 0; opacity:0.92;">Спасибо за доверие к <span style="color:#F9E27D; font-weight:700;">AURUM</span> — ваша заявка успешно получена.</p>
                    <p style="margin:12px 0 0; opacity:0.85;">Мы внимательно изучим детали и свяжемся с вами лично по e-mail в течение ближайших <strong>24 часов</strong>, чтобы спокойно согласовать формат сервиса.</p>
                    <p style="margin:12px 0 0; opacity:0.80;">Ваши данные и файлы обрабатываются строго конфиденциально.</p>

                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:18px;">
                      <tr>
                        <td style="padding-right:10px;">${primaryButton(replyHref, "Добавить детали")}</td>
                        <td>${secondaryButton(`mailto:${brandMailTo}`, "E-mail")}</td>
                      </tr>
                    </table>

                    <div style="margin-top:18px; border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:14px 16px; background:#111111; background:rgba(0,0,0,0.35);">
                      <div style="font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
                        <div style="opacity:0.9;">С уважением,</div>
                        <div style="margin-top:6px; font-weight:700; color:#F9E27D;">Аурика Макуха</div>
                        <div style="margin-top:6px; font-family:Georgia, 'Times New Roman', serif; color:#F9E27D; letter-spacing:0.06em;">
                          AURUM — Золотой стандарт чистоты
                        </div>
                      </div>
                    </div>
                  </td></tr>
                </table>
              </td>
            </tr>
          </table>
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
        (name ? `Hello ${name},\n\n` : "Hello,\n\n") +
        "Thank you for choosing AURUM — we have safely received your request.\n\n" +
        "We will review the details carefully and reply personally by email within the next 24 hours.\n\n" +
        "All information and files you shared are handled in strict confidence.\n\n" +
        "Kind regards,\n" +
        "Aurika Makukha\n" +
        "AURUM — The Gold Standard of Cleanliness";

    const html = `
    <!doctype html>
    <html>
      <body style="margin:0; padding:0; background:#000;">
        ${brandHead(title, subtitle, logoCid ?? EMAIL_LOGO_CID)}
        <div style="background:#0A0A0A;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; background:#0A0A0A;">
            <tr>
              <td style="padding:18px 18px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="max-width:680px; width:100%; margin:0 auto;">
                  <tr><td style="font-family:Arial, Helvetica, sans-serif; color:#E0E0E0; line-height:1.75;">
                    <p style="margin:0;">${greetingCustomer(locale, name)}</p>
                    <p style="margin:12px 0 0; opacity:0.92;">Thank you for choosing <span style="color:#F9E27D; font-weight:700;">AURUM</span> — we have safely received your request.</p>
                    <p style="margin:12px 0 0; opacity:0.85;">We will review the details carefully and reply personally by email within the next <strong>24 hours</strong>.</p>
                    <p style="margin:12px 0 0; opacity:0.80;">All information and files you shared are handled in strict confidence.</p>

                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:18px;">
                      <tr>
                        <td style="padding-right:10px;">${primaryButton(replyHref, "Add details")}</td>
                        <td>${secondaryButton(`mailto:${brandMailTo}`, "Email")}</td>
                      </tr>
                    </table>

                    <div style="margin-top:18px; border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:14px 16px; background:#111111; background:rgba(0,0,0,0.35);">
                      <div style="font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
                        <div style="opacity:0.9;">Kind regards,</div>
                        <div style="margin-top:6px; font-weight:700; color:#F9E27D;">Aurika Makukha</div>
                        <div style="margin-top:6px; font-family:Georgia, 'Times New Roman', serif; color:#F9E27D; letter-spacing:0.06em;">
                          AURUM — The Gold Standard of Cleanliness
                        </div>
                      </div>
                    </div>
                  </td></tr>
                </table>
              </td>
            </tr>
          </table>
        </div>
        ${brandFooter(locale)}
      </body>
    </html>
    `.trim();

    return { subject, html, text };
  }

  // DE default
  const subject = "Vielen Dank — Ihre Anfrage bei AURUM ist eingegangen";
  const title = "Vielen Dank — Ihre Anfrage ist eingegangen";
  const subtitle = "Wir melden uns persönlich innerhalb von 24 Stunden.";

  const text =
      (name ? `Guten Tag ${name},\n\n` : "Guten Tag,\n\n") +
      "vielen Dank für Ihr Vertrauen in AURUM — Ihre Anfrage ist sicher bei uns eingegangen.\n\n" +
      "Wir prüfen Ihre Angaben sorgfältig und melden uns innerhalb der nächsten 24 Stunden persönlich per E-Mail.\n\n" +
      "Alle Daten und hochgeladenen Dateien behandeln wir selbstverständlich streng vertraulich.\n\n" +
      "Mit freundlichen Grüßen\n" +
      "Aurika Makukha\n" +
      "AURUM — Der Goldstandard der Sauberkeit";

  const html = `
  <!doctype html>
  <html>
    <body style="margin:0; padding:0; background:#000;">
      ${brandHead(title, subtitle, logoCid ?? EMAIL_LOGO_CID)}
      <div style="background:#0A0A0A;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; background:#0A0A0A;">
          <tr>
            <td style="padding:18px 18px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="max-width:680px; width:100%; margin:0 auto;">
                <tr><td style="font-family:Arial, Helvetica, sans-serif; color:#E0E0E0; line-height:1.75;">
                  <p style="margin:0;">${greetingCustomer(locale, name)}</p>
                  <p style="margin:12px 0 0; opacity:0.92;">vielen Dank für Ihr Vertrauen in <span style="color:#F9E27D; font-weight:700;">AURUM</span> — Ihre Anfrage ist sicher bei uns eingegangen.</p>
                  <p style="margin:12px 0 0; opacity:0.85;">Wir melden uns innerhalb der nächsten <strong>24 Stunden</strong> persönlich per E-Mail, um die Details in Ruhe abzustimmen.</p>
                  <p style="margin:12px 0 0; opacity:0.80;">Alle Daten und hochgeladenen Dateien behandeln wir selbstverständlich streng vertraulich.</p>

                  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:18px;">
                    <tr>
                      <td style="padding-right:10px;">${primaryButton(replyHref, "Details ergänzen")}</td>
                      <td>${secondaryButton(`mailto:${brandMailTo}`, "E-Mail")}</td>
                    </tr>
                  </table>

                  <div style="margin-top:18px; border:1px solid rgba(212,175,55,0.20); border-radius:18px; padding:14px 16px; background:#111111; background:rgba(0,0,0,0.35);">
                    <div style="font-family:Arial, Helvetica, sans-serif; font-size:14px; color:#E0E0E0; line-height:1.65;">
                      <div style="opacity:0.9;">Mit freundlichen Grüßen</div>
                      <div style="margin-top:6px; font-weight:700; color:#F9E27D;">Aurika Makukha</div>
                      <div style="margin-top:6px; font-family:Georgia, 'Times New Roman', serif; color:#F9E27D; letter-spacing:0.06em;">
                        AURUM — Der Goldstandard der Sauberkeit
                      </div>
                    </div>
                  </div>
                </td></tr>
              </table>
            </td>
          </tr>
        </table>
      </div>
      ${brandFooter(locale)}
    </body>
  </html>
  `.trim();

  return { subject, html, text };
}