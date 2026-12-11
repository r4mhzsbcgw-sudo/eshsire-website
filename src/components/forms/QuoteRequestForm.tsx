"use client";

import { useEffect, useRef, useState } from "react";
import { products } from "@/content/product-specifications";
import { usePathname } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { siteConfig } from "@/lib/config";
import { trackEvent } from "@/lib/analytics";
import { CUSTOMER_TYPES, PRODUCT_INTERESTS } from "@/lib/inquiries/types";

type QuoteRequestFormProps = {
  sourcePage?: string;
  id?: string;
  compact?: boolean;
};

type FormOutcome = "idle" | "submitting" | "success" | "validation_error" | "delivery_failed";

function getWhatsAppHref(): string {
  const fromEnv = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  const num = fromEnv || siteConfig.whatsapp;
  return `https://wa.me/${num}`;
}

export function QuoteRequestForm({
  sourcePage = "website",
  id = "quote-form",
  compact = false,
}: QuoteRequestFormProps) {
  const { locale, dict } = useLocale();
  const pathname = usePathname();
  const f = dict.contact.quoteForm;
  const [status, setStatus] = useState<FormOutcome>("idle");
  const [ready, setReady] = useState(false);
  const [product, setProduct] = useState("");
  const [intent, setIntent] = useState("price");
  const attempt = useRef<{ fingerprint: string; id: string }>();
  const busy = useRef(false);
  useEffect(() => {
    const search = new URLSearchParams(location.search);
    const preset = PRODUCT_INTERESTS.find(key => key === search.get("product"));
    setProduct(preset ?? "");
    const requested = search.get("intent");
    setIntent(requested === "samples" || requested === "catalog" ? requested : "price");
    setReady(true);
  }, [pathname]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    setStatus("submitting");

    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const whatsapp = String(data.get("whatsapp") ?? "").trim();

    if (!email && !whatsapp) {
      setStatus("validation_error");
      return;
    }

    const productInterest = String(data.get("productInterest") ?? "");
    const payload = {
      name: data.get("name"),
      company: data.get("company"),
      email: data.get("email"),
      whatsapp: data.get("whatsapp"),
      country: data.get("country"),
      productInterest: data.get("productInterest"),
      quantity: data.get("quantity"),
      targetPort: data.get("targetPort"),
      oemNeeded: data.get("oemNeeded"),
      targetPrice: data.get("targetPrice"),
      customerType: data.get("customerType"),
      message: data.get("message"),
      website: data.get("website"),
      locale,
      intent,
      sourcePage,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    };

    busy.current = true;
    try {
      const fingerprint = JSON.stringify(payload);
      if (attempt.current?.fingerprint !== fingerprint) attempt.current = { fingerprint, id: crypto.randomUUID() };
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, submissionId: attempt.current.id }),
      });
      const json = (await res.json()) as { ok?: boolean; received?: boolean; firstReceipt?: boolean; test?: boolean; userMessage?: string };

      if (json.userMessage === "validation_error" || res.status === 400) {
        setStatus("validation_error");
        return;
      }

      if (!res.ok || json.ok !== true || json.received !== true || json.userMessage !== "success") {
        setStatus("delivery_failed");
        return;
      }

      if (json.received === true && json.firstReceipt === true && json.test === false) {
        trackEvent("generate_lead", {
          page_path: pathname,
          language: locale,
          cta_location: compact ? "quote_form_compact" : "quote_form",
          product_interest: productInterest,
          request_intent: intent as "price" | "samples" | "catalog",
        });
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("delivery_failed");
    } finally {
      busy.current = false;
    }
  }

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-industrial-mist outline-none backdrop-blur-sm transition-colors focus:border-accent focus:ring-1 focus:ring-accent";
  const selectClass = `${inputClass} appearance-none`;

  if (status === "success") {
    return (
      <div id={id} className="glass-card border border-accent/30 bg-accent/5 p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">{f.successLabel}</p>
        <h3 className="mt-3 text-xl font-bold text-white md:text-2xl">{f.successTitle}</h3>
        <p className="mt-3 text-sm leading-relaxed text-industrial-light md:text-base">{f.successMessage}</p>
        <button
          type="button"
          onClick={() => { attempt.current = undefined; setStatus("idle"); }}
          className="mt-6 text-sm font-semibold text-accent hover:underline"
        >
          {f.submitAnother}
        </button>
      </div>
    );
  }

  const feedback = status === "validation_error" ? (
      <div role="alert" className="mt-4 border border-amber-500/30 p-4">
        <h3 className="text-xl font-bold text-white md:text-2xl">{f.validationErrorTitle}</h3>
        <p className="mt-3 text-sm leading-relaxed text-industrial-light md:text-base">
          {f.validationErrorMessage}
        </p>
      </div>
    ) : status === "delivery_failed" ? (
      <div role="alert" className="mt-4 border border-red-500/30 p-4">
        <h3 className="text-xl font-bold text-white md:text-2xl">{f.deliveryFailedTitle}</h3>
        <p className="mt-3 text-sm leading-relaxed text-industrial-light md:text-base">
          {f.deliveryFailedMessage}
        </p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <a
            href={getWhatsAppHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg bg-[#25D366] px-6 py-3 text-sm font-bold text-white hover:opacity-90"
          >
            {f.contactWhatsApp}
          </a>
          <a
            href={`mailto:${siteConfig.email}`}
            className="inline-flex items-center justify-center rounded-lg border border-white/20 px-6 py-3 text-sm font-bold text-white hover:border-accent"
          >
            {f.contactEmail}
          </a>
        </div>
      </div>
    ) : null;

  return (
    <form id={id} method="post" action="/api/inquiries" onSubmit={handleSubmit} className={`relative scroll-mt-28 glass-card ${compact ? "p-5 md:p-6" : "p-6 md:p-8"}`}>
      {!compact && (
        <>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">{f.label}</p>
          <h3 className="mt-2 text-xl font-bold text-white md:text-2xl">{f.title}</h3>
          <p className="mt-2 text-sm text-industrial-mist">{f.subtitle}</p>
        </>
      )}

      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${compact ? "mt-0" : "mt-6"}`}>
        <input name="name" required placeholder={f.name} className={inputClass} autoComplete="name" />
        <input name="company" placeholder={f.company} className={inputClass} autoComplete="organization" />
        <input name="email" type="email" placeholder={f.email} className={inputClass} autoComplete="email" />
        <input name="whatsapp" placeholder={f.whatsapp} className={inputClass} autoComplete="tel" />
        <input name="country" required placeholder={f.country} className={inputClass} autoComplete="country-name" />
        <select name="customerType" required className={selectClass} defaultValue="">
          <option value="" disabled className="bg-industrial-dark">
            {f.selectCustomerType}
          </option>
          {CUSTOMER_TYPES.map((key) => (
            <option key={key} value={key} className="bg-industrial-dark">
              {f.customerTypes[key]}
            </option>
          ))}
        </select>
        <select name="productInterest" aria-label={f.selectProduct} required className={selectClass} value={product} onChange={event => setProduct(event.target.value)}>
          <option value="" disabled className="bg-industrial-dark">
            {f.selectProduct}
          </option>
          {PRODUCT_INTERESTS.map((key) => (
            <option key={key} value={key} className="bg-industrial-dark">
              {products.find(item => item.slug === key)?.name[0] ?? (f.products as Record<string, string>)[key] ?? "LVT Flooring"}
            </option>
          ))}
        </select>
        <label>Request type
          <select name="intent" className={selectClass} value={intent} onChange={event => setIntent(event.target.value)}>
            <option value="price" className="bg-industrial-dark">Quote</option>
            <option value="samples" className="bg-industrial-dark">Samples</option>
            <option value="catalog" className="bg-industrial-dark">Catalog</option>
          </select>
        </label>
        <input name="quantity" placeholder={f.quantity} className={inputClass} />
        <input name="targetPort" placeholder={f.targetPort} className={inputClass} />
        <select name="oemNeeded" className={selectClass} defaultValue="">
          <option value="" className="bg-industrial-dark">
            {f.oemNeeded}
          </option>
          <option value="yes" className="bg-industrial-dark">
            {f.oemOptions.yes}
          </option>
          <option value="no" className="bg-industrial-dark">
            {f.oemOptions.no}
          </option>
          <option value="unsure" className="bg-industrial-dark">
            {f.oemOptions.unsure}
          </option>
        </select>
        <input name="targetPrice" placeholder={f.targetPrice} className={inputClass} />
      </div>
      <p className="mt-3 text-xs text-industrial-mist">{f.contactHint}</p>
      <textarea
        name="message"
        required
        rows={compact ? 3 : 4}
        placeholder={f.messagePlaceholder}
        className={`${inputClass} mt-4`}
      />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
      />
      {feedback}
      <noscript><a href={`mailto:${siteConfig.email}`}>{f.contactEmail}</a></noscript>
      <button
        type="submit"
        disabled={!ready || status === "submitting"}
        className="mt-4 w-full bg-accent py-3.5 text-sm font-bold uppercase tracking-wider text-industrial-dark transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:px-10"
      >
        {status === "submitting" ? f.submitting : f.submit}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-industrial-mist">{f.privacyNote}</p>
    </form>
  );
}
