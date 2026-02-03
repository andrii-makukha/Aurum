"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTerminModal } from "./TerminModalProvider";

const MAX_FILES = 10;
// Клиентский лимит для UX (сервер всё равно решающий)
const MAX_TOTAL_BYTES = 10 * 1024 * 1024; // 10 MB

type ApiOk = { ok: true; autoReply?: boolean };
type ApiErr = { ok: false; error?: string; details?: any };

function cx(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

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

function scrollFieldIntoView(el: HTMLElement | null) {
  if (!el) return;
  // небольшой таймаут, чтобы браузер успел открыть клавиатуру
  window.setTimeout(() => {
    try {
      el.scrollIntoView({ block: "center", behavior: "smooth" });
    } catch {
      // ignore
    }
  }, 60);
}

export default function TerminModal() {
  const t = useTranslations("termin");
  const locale = useLocale();
  const { close } = useTerminModal();

  const fileRef = useRef<HTMLInputElement | null>(null);
  const firstFieldRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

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
      name.trim() && contact.trim() && isContactValid && serviceKey && !loading
  );

  // Focus first field on mount (premium UX)
  useEffect(() => {
    const id = window.setTimeout(() => {
      firstFieldRef.current?.focus();
      scrollFieldIntoView(firstFieldRef.current);
    }, 80);
    return () => window.clearTimeout(id);
  }, []);

  // ESC closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close]);

  // Lock body scroll when modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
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

      const serviceLabel = t(`service.${serviceKey}` as any);
      form.append("service", serviceLabel);
      form.append("serviceKey", String(serviceKey));

      form.append("message", message);
      form.append("locale", locale);

      // honeypot
      form.append("company", company);

      files.forEach((f) => form.append("files", f));

      const res = await fetch("/api/termin", { method: "POST", body: form });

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
      // при ошибке мягко прокрутим к верху панели (чтобы пользователь увидел сообщение)
      panelRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  }

  return (
      <div className="fixed inset-0 z-[60]">
        {/* Backdrop (blur + gradient for readability) */}
        <button
            type="button"
            aria-label={t("close")}
            onClick={close}
            className="absolute inset-0 bg-black/55 backdrop-blur-md"
        >
          <span className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/55 to-black/80" />
        </button>

        {/* Centering wrapper */}
        <div className="relative z-[61] h-full w-full flex items-end md:items-center justify-center p-3 sm:p-4 md:p-6">
          {/* Panel: mobile = almost fullscreen sheet, desktop = classic */}
          <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={t("title")}
              className={cx(
                  "w-full max-w-2xl overflow-hidden",
                  "rounded-3xl border border-gold/25 bg-bg/95 backdrop-blur",
                  "shadow-[0_30px_80px_rgba(0,0,0,0.7)]",
                  // mobile height strategy: use svh
                  "max-h-[calc(100svh-1rem)] md:max-h-[calc(100vh-6rem)]"
              )}
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 border-b border-gold/15 bg-bg/92 backdrop-blur px-5 sm:px-6 py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                    {t("kicker")}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl md:text-3xl tracking-wide text-gold">
                    {t("title")}
                  </h2>
                  <p className="mt-2 text-sm md:text-base text-text-secondary leading-relaxed">
                    {t("subtitle")}
                  </p>
                </div>

                <button
                    type="button"
                    onClick={close}
                    className={cx(
                        "h-11 w-11 shrink-0 rounded-2xl",
                        "border border-gold/25 bg-bg/70 backdrop-blur",
                        "hover:border-gold/60 transition",
                        "flex items-center justify-center",
                        "text-gold"
                    )}
                    aria-label={t("close")}
                    title={t("close")}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Form layout: body scroll + sticky footer */}
            <form onSubmit={onSubmit} aria-busy={loading} className="relative">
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

              {/* Scrollable Body */}
              <div
                  className={cx(
                      "px-5 sm:px-6 py-5",
                      // this is the key: internal scrolling
                      "overflow-y-auto overscroll-contain",
                      "max-h-[calc(100svh-18rem)] md:max-h-[calc(100vh-18rem)]"
                  )}
              >
                {/* Status (top, always visible after scrollTo top) */}
                <div aria-live="polite" className="mb-4">
                  {done === "ok" && (
                      <div className="rounded-2xl border border-gold/25 bg-black/25 p-4 text-sm text-text">
                        {t("success")}
                      </div>
                  )}

                  {done === "err" && (
                      <div className="rounded-2xl border border-red-500/30 bg-black/25 p-4 text-sm text-text">
                        {errorMsg ?? t("error")}
                      </div>
                  )}
                </div>

                <div className="grid gap-4">
                  {/* Name + Contact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block">
                    <span className="text-xs uppercase tracking-[0.35em] opacity-60">
                      {t("nameLabel")}
                    </span>
                      <input
                          ref={firstFieldRef}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          onFocus={(e) => scrollFieldIntoView(e.currentTarget)}
                          required
                          autoComplete="name"
                          className={cx(
                              "mt-2 w-full h-12 rounded-2xl px-4",
                              "border border-gold/20 bg-black/25",
                              "text-text placeholder:opacity-55",
                              "outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/30 transition"
                          )}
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
                          onFocus={(e) => scrollFieldIntoView(e.currentTarget)}
                          required
                          autoComplete={isLikelyEmail ? "email" : "tel"}
                          inputMode={isLikelyEmail ? "email" : "tel"}
                          className={cx(
                              "mt-2 w-full h-12 rounded-2xl px-4",
                              "border border-gold/20 bg-black/25",
                              "text-text placeholder:opacity-55",
                              "outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/30 transition"
                          )}
                          placeholder={t("contactPh")}
                      />
                      {!isContactValid && contact.trim().length > 0 && (
                          <p className="mt-2 text-xs text-red-300/80">
                            {t("contactInvalid")}
                          </p>
                      )}
                    </label>
                  </div>

                  {/* Service */}
                  <label className="block">
                  <span className="text-xs uppercase tracking-[0.35em] opacity-60">
                    {t("serviceLabel")}
                  </span>
                    <select
                        value={serviceKey}
                        onChange={(e) => setServiceKey(e.target.value as any)}
                        onFocus={(e) => scrollFieldIntoView(e.currentTarget)}
                        required
                        className={cx(
                            "mt-2 w-full h-12 rounded-2xl px-4",
                            "border border-gold/20 bg-black/25",
                            "text-text",
                            "outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/30 transition"
                        )}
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

                  {/* Message */}
                  <label className="block">
                  <span className="text-xs uppercase tracking-[0.35em] opacity-60">
                    {t("messageLabel")}
                  </span>
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onFocus={(e) => scrollFieldIntoView(e.currentTarget)}
                        rows={4}
                        className={cx(
                            "mt-2 w-full rounded-2xl px-4 py-3",
                            "border border-gold/20 bg-black/25",
                            "text-text placeholder:opacity-55",
                            "outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/30 transition"
                        )}
                        placeholder={t("messagePh")}
                    />
                  </label>

                  {/* Files */}
                  <label className="block">
                  <span className="text-xs uppercase tracking-[0.35em] opacity-60">
                    {t("filesLabel")}
                  </span>

                    <input
                        ref={fileRef}
                        type="file"
                        multiple
                        accept="image/*,.heic,.heif"
                        onChange={(e) => onPickFiles(e.target.files)}
                        className="hidden"
                    />

                    <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                      <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className={cx(
                              "h-12 px-4 rounded-2xl",
                              "inline-flex items-center justify-center",
                              "border border-gold/25 bg-black/25",
                              "text-sm uppercase tracking-widest text-gold",
                              "hover:border-gold/60 transition"
                          )}
                      >
                        {t("filesButton")}
                      </button>

                      <p className="text-xs sm:text-sm text-text-secondary leading-snug">
                        {files.length > 0
                            ? t("filesSelected", { count: files.length })
                            : t("filesEmpty")}
                      </p>
                    </div>

                    <p className="mt-2 text-xs text-text-secondary/80 leading-relaxed">
                      {t("filesHint")}
                    </p>

                    {filesWarn && (
                        <p className="mt-2 text-xs text-amber-200/80">{filesWarn}</p>
                    )}
                  </label>

                  {/* Small spacer so last field is not glued to footer */}
                  <div className="h-2" />
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="sticky bottom-0 z-10 border-t border-gold/15 bg-bg/92 backdrop-blur px-5 sm:px-6 py-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                      type="button"
                      onClick={close}
                      className={cx(
                          "h-12 rounded-2xl",
                          "border border-gold/20 bg-transparent",
                          "text-text-secondary hover:text-text hover:border-gold/50",
                          "transition"
                      )}
                  >
                    {t("cancel")}
                  </button>

                  <button
                      type="submit"
                      disabled={!canSubmit}
                      className={cx(
                          "h-12 rounded-2xl",
                          "bg-gradient-to-r from-gold to-gold-light",
                          "text-black text-sm uppercase tracking-widest font-semibold",
                          "shadow-gold hover:shadow-gold transition",
                          "disabled:opacity-60"
                      )}
                  >
                    {loading ? t("sending") : t("submit")}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
  );
}