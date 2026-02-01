# AURUM — Premium Cleaning Website (Next.js + next-intl)

AURUM is a multilingual (DE/EN/RU) marketing website with a premium appointment/request modal.
It includes email notifications via SMTP, optional customer auto-reply, and rate limiting via Upstash.

## Tech Stack

- Next.js (App Router)
- next-intl (i18n with locale prefix `/de|en|ru`)
- TailwindCSS
- Nodemailer (SMTP)
- Upstash Redis + Ratelimit (anti-spam)

## Project Structure (important parts)

- `src/app/[locale]/(site)/...` — site pages
- `src/app/api/termin/route.ts` — appointment form API (uploads + mail + rate limit)
- `src/lib/i18n/request.ts` — next-intl request config
- `src/messages/{de,en,ru}.json` — translation dictionaries
- `public/email-logo.png` — logo embedded in emails via CID (recommended)

## Getting Started (Local)

Install dependencies:

```bash
npm install

Run dev server:
npm run dev

Open:
	•	http://localhost:3000/de
	•	http://localhost:3000/en
	•	http://localhost:3000/ru

Locale prefix is always enabled via middleware.

i18n Key Check

This project includes a script to validate translation keys:

npm run i18n:check

Environment Variables

Create .env.local (do not commit it). Required variables:

Mail (SMTP)
	•	SMTP_HOST — SMTP host
	•	SMTP_PORT — SMTP port (465 secure / 587 STARTTLS)
	•	SMTP_USER — SMTP username
	•	SMTP_PASS — SMTP password
	•	SMTP_FROM — sender address (e.g. "AURUM <info@aurum-cleaning.de>")
	•	MAIL_TO — owner inbox (where requests arrive)

Optional SMTP settings:
	•	SMTP_SECURE — true|false (auto inferred from port if not set)
	•	SMTP_TLS_REJECT_UNAUTHORIZED — true|false (default true)
	•	SMTP_CONNECTION_TIMEOUT — ms (default 10000)
	•	SMTP_GREETING_TIMEOUT — ms (default 10000)
	•	SMTP_SOCKET_TIMEOUT — ms (default 20000)
	•	SMTP_POOL — true|false
	•	SMTP_MAX_CONNECTIONS — number
	•	SMTP_MAX_MESSAGES — number

Upload limits
	•	UPLOAD_MAX_BYTES — total max bytes for all files (default 10MB)
	•	UPLOAD_MAX_FILE_BYTES — max bytes per file (default 5MB)

Upstash (Rate limit)

Upstash client uses Redis.fromEnv() — you must set the REST env vars:
	•	UPSTASH_REDIS_REST_URL
	•	UPSTASH_REDIS_REST_TOKEN

Optional:
	•	RATELIMIT_ANALYTICS=true

Emails: Logo

To embed the brand logo in outgoing emails, put the file here:
	•	public/email-logo.png

The backend attaches it with CID (aurumlogo@aurum) and templates render it via:
<img src="cid:aurumlogo@aurum" />

Deployment (Vercel)

Recommended:
	1.	Add all env vars in Vercel Project Settings
	2.	Deploy

Notes:
	•	API route uses runtime = "nodejs" for nodemailer/Buffer usage.
	•	Rate limiting requires Upstash env vars.

Scripts
	•	npm run dev — local dev
	•	npm run build — production build
	•	npm run start — start production server
	•	npm run lint — eslint
	•	npm run i18n:check — translation consistency check# Aurum
