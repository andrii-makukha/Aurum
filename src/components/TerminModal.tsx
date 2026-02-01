"use client";

import { useTranslations, useLocale } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTerminModal } from "./TerminModalProvider";

const MAX_FILES = 10;
// Клиентский лимит для UX (сервер всё равно решающий)
const MAX_TOTAL_BYTES = 10 * 1024 * 1024; // 10 MB

type ApiOk = { ok: true; autoReply?: boolean };
type ApiErr = { ok: false; error?: string; details?: any };

function looksLikeEmailOrPhone(value: string) {
  const s = value.trim();

  // Email (простая практичная проверка)
  const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(s);

  // Телефон (плюс, пробелы, скобки, дефисы, точки; минимум 7 символов)
  const phone = /^[+()\-.\s0-9]{7,}$/.test(s);

  return email || phone;
}

function totalSize(files: File[]) {
  return files.reduce((sum, f) => sum + (f?.size ?? 0), 0);
}

type ServiceKey =
    | "vip"
    | "lifestyle"
    | "after"
    | "holiday"
    | "office"
    | "organizing"
    | "concierge";

export default function TerminModal() {
  const t = useTranslations("termin");
  const locale = useLocale();
  const { close } = useTerminModal();

  const fileRef = useRef<HTMLInputElement | null>(null);
  const firstFieldRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [serviceKey, setServiceKey] = useState<ServiceKey | "">("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  // Honeypot: humans never fill it
  const [company, setCompany] = useState("");

  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<null | "ok" | "err">(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [filesWarn, setFilesWarn] = useState<string | null>(null);

  const isContactValid = useMemo(() => looksLikeEmailOrPhone(contact), [contact]);
  const isLikelyEmail = useMemo(() => contact.includes("@"), [contact]);

  const canSubmit = Boolean(
      name.trim() &&
      contact.trim() &&
      isContactValid &&
      serviceKey &&
      !loading
  );

  // Focus first field on mount (premium UX)
  useEffect(() => {
    const id = window.setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => window.clearTimeout(id);
  }, []);

  function resetFileInput() {
    if (fileRef.current) fileRef.current.value = "";
  }

  function onPickFiles(list: FileList | null) {
    setDone(null);
    setErrorMsg(null);
    setFilesWarn(null);

    if (!list) {
      setFiles([]);
      resetFileInput();
      return;
    }

    const allPicked = Array.from(list);
    const picked = allPicked.filter((f) => f.type?.startsWith("image/"));

    if (picked.length !== allPicked.length) {
      // Пользователь выбрал не-изображения — предупреждаем
      setFilesWarn(t("filesOnlyImages"));
    }

    if (picked.length > MAX_FILES) {
      setFiles([]);
      resetFileInput();
      setDone("err");
      setErrorMsg(t("tooManyFiles", { max: MAX_FILES }));
      return;
    }

    const bytes = totalSize(picked);
    if (bytes > MAX_TOTAL_BYTES) {
      setFiles([]);
      resetFileInput();
      setDone("err");
      setErrorMsg(t("fileTooLarge"));
      return;
    }

    setFiles(picked);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    if (!canSubmit) {
      if (contact.trim() && !isContactValid) {
        setDone("err");
        setErrorMsg(t("contactInvalid"));
      }
      return;
    }

    setLoading(true);
    setDone(null);
    setErrorMsg(null);

    try {
      const form = new FormData();
      form.append("name", name.trim());
      form.append("contact", contact.trim());

      // service: лейбл для красивых писем
      // serviceKey: стабильный ключ на будущее
      const serviceLabel = t(`service.${serviceKey}` as any);
      form.append("service", serviceLabel);
      form.append("serviceKey", String(serviceKey));

      form.append("message", message);
      form.append("locale", locale);

      // honeypot
      form.append("company", company);

      files.forEach((f) => form.append("files", f));

      const res = await fetch("/api/termin", {
        method: "POST",
        body: form,
      });

      let payload: ApiOk | ApiErr | null = null;
      try {
        payload = (await res.json()) as any;
      } catch {
        payload = null;
      }

      if (!res.ok) {
        const msg =
            (payload && "error" in payload && payload.error) ||
            (res.status === 413 ? t("fileTooLarge") : null) ||
            (res.status === 429 ? t("rateLimited") : null) ||
            t("error");
        throw new Error(msg);
      }

      setDone("ok");

      // reset form
      setName("");
      setContact("");
      setServiceKey("");
      setMessage("");
      setFiles([]);
      setCompany("");
      setFilesWarn(null);
      resetFileInput();

      window.setTimeout(() => close(), 1200);
    } catch (err: any) {
      setDone("err");
      setErrorMsg(err?.message ? String(err.message) : t("error"));
    } finally {
      setLoading(false);
    }
  }

  return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
        {/* Backdrop */}
        <button
            type="button"
            aria-label={t("close")}
            onClick={close}
            className="absolute inset-0 bg-black/70"
        />

        {/* Panel */}
        <div
            role="dialog"
            aria-modal="true"
            aria-label={t("title")}
            className="relative w-full max-w-2xl rounded-3xl border border-gold/25 bg-bg/95 backdrop-blur p-6 md:p-8 shadow-[0_30px_80px_rgba(0,0,0,0.7)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("kicker")}
              </p>
              <h2 className="mt-2 font-serif text-2xl md:text-3xl tracking-wide">
                {t("title")}
              </h2>
              <p className="mt-3 text-sm md:text-base opacity-70 leading-relaxed">
                {t("subtitle")}
              </p>
            </div>

            <button
                type="button"
                onClick={close}
                className="rounded-xl border border-gold/25 px-3 py-2 text-xs uppercase tracking-widest opacity-70 hover:opacity-100 hover:border-gold/60 transition"
            >
              {t("close")}
            </button>
          </div>

          <form onSubmit={onSubmit} className="mt-8 space-y-4" aria-busy={loading}>
            {/* Honeypot */}
            <div className="absolute left-[-10000px] top-auto w-px h-px overflow-hidden">
              <label>
                Company
                <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    autoComplete="off"
                    tabIndex={-1}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
              <span className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("nameLabel")}
              </span>
                <input
                    ref={firstFieldRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    className="mt-2 w-full rounded-xl border border-gold/20 bg-black/30 px-4 py-3 outline-none focus:border-gold/60 transition"
                    placeholder={t("namePh")}
                />
              </label>

              <label className="block">
              <span className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("contactLabel")}
              </span>
                <input
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    required
                    autoComplete={isLikelyEmail ? "email" : "tel"}
                    inputMode={isLikelyEmail ? "email" : "tel"}
                    className="mt-2 w-full rounded-xl border border-gold/20 bg-black/30 px-4 py-3 outline-none focus:border-gold/60 transition"
                    placeholder={t("contactPh")}
                />
                {!isContactValid && contact.trim().length > 0 && (
                    <p className="mt-2 text-xs text-red-300/80">
                      {t("contactInvalid")}
                    </p>
                )}
              </label>
            </div>

            <label className="block">
            <span className="text-xs uppercase tracking-[0.35em] opacity-60">
              {t("serviceLabel")}
            </span>
              <select
                  value={serviceKey}
                  onChange={(e) => setServiceKey(e.target.value as any)}
                  required
                  className="mt-2 w-full rounded-xl border border-gold/20 bg-black/30 px-4 py-3 outline-none focus:border-gold/60 transition"
              >
                <option value="" disabled>
                  {t("serviceSelect")}
                </option>

                <option value="vip">{t("service.vip")}</option>
                <option value="lifestyle">{t("service.lifestyle")}</option>
                <option value="after">{t("service.after")}</option>
                <option value="holiday">{t("service.holiday")}</option>
                <option value="office">{t("service.office")}</option>
                <option value="organizing">{t("service.organizing")}</option>
                <option value="concierge">{t("service.concierge")}</option>
              </select>
            </label>

            <label className="block">
            <span className="text-xs uppercase tracking-[0.35em] opacity-60">
              {t("messageLabel")}
            </span>
              <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="mt-2 w-full rounded-xl border border-gold/20 bg-black/30 px-4 py-3 outline-none focus:border-gold/60 transition"
                  placeholder={t("messagePh")}
              />
            </label>

            <label className="block">
            <span className="text-xs uppercase tracking-[0.35em] opacity-60">
              {t("filesLabel")}
            </span>

              <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => onPickFiles(e.target.files)}
                  className="hidden"
              />

              <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center justify-center rounded-xl border border-gold/25 bg-black/30 px-4 py-3 text-sm uppercase tracking-widest hover:border-gold/60 transition"
                >
                  {t("filesButton")}
                </button>

                <p className="text-xs opacity-65">
                  {files.length > 0
                      ? t("filesSelected", { count: files.length })
                      : t("filesEmpty")}
                </p>
              </div>

              <p className="mt-2 text-xs opacity-55">{t("filesHint")}</p>

              {filesWarn && (
                  <p className="mt-2 text-xs text-amber-200/80">{filesWarn}</p>
              )}
            </label>

            {/* Success/Error */}
            <div aria-live="polite">
              {done === "ok" && (
                  <div className="rounded-2xl border border-gold/25 bg-black/30 p-4 text-sm">
                    {t("success")}
                  </div>
              )}

              {done === "err" && (
                  <div className="rounded-2xl border border-red-500/30 bg-black/30 p-4 text-sm">
                    {errorMsg ?? t("error")}
                  </div>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-end">
              <button
                  type="button"
                  onClick={close}
                  className="rounded-xl border border-gold/20 px-6 py-3 text-sm uppercase tracking-widest opacity-80 hover:opacity-100 hover:border-gold/60 transition"
              >
                {t("cancel")}
              </button>

              <button
                  type="submit"
                  disabled={!canSubmit}
                  className="rounded-xl bg-gradient-to-r from-gold to-gold-light px-6 py-3 text-black text-sm uppercase tracking-widest shadow-gold hover:shadow-gold transition disabled:opacity-60"
              >
                {loading ? t("sending") : t("submit")}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}