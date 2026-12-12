"use client";

import { useEffect, useRef, useState } from "react";
import { products } from "@/content/product-specifications";
import { usePathname } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { getWhatsAppUrl, siteConfig } from "@/lib/config";
import { trackEvent } from "@/lib/analytics";
import { CUSTOMER_TYPES, PRODUCT_INTERESTS } from "@/lib/inquiries/types";

type QuoteRequestFormProps = {
  sourcePage?: string;
  id?: string;
  compact?: boolean;
};

type FormOutcome = "idle" | "submitting" | "success" | "validation_error" | "delivery_failed";

export function QuoteRequestForm({
  sourcePage = "website",
  id = "quote-form",
  compact = false,
}: QuoteRequestFormProps) {
  const { locale, dict } = useLocale();
  const pathname = usePathname();
  const f = dict.contact.quoteForm;
  const english = locale === "en";
  const label = (value: string) => value.replace(/[ *]+$/, "");
  const field = (name: string, title: string, options: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label>{label(title)}{options.required && <span className="sr-only"> *</span>}
      <input name={name} {...options} />
    </label>
  );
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
    const detail = (field: string, heading: string) => {
      const value = String(data.get(field) ?? "").trim();
      return value ? `${heading}: ${value}` : "";
    };
    const message = [
      detail("specification", "Specification"),
      detail("purchaseWindow", "Target order date"),
      String(data.get("message") ?? "").trim(),
    ].filter(Boolean).join("\n");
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
      message,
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

  if (status === "success") {
    return (
      <div id={id} className="brand-form" role="status">
        <h3>{f.successTitle}</h3>
        <p className="mt-2">{f.successMessage}</p>
        <button type="button" onClick={() => { attempt.current = undefined; setStatus("idle"); }}
          className="brand-text-link mt-4">{f.submitAnother}</button>
      </div>
    );
  }

  return (
    <form id={id} method="post" action="/api/inquiries" onSubmit={handleSubmit} className="brand-form relative">
      {!compact && <><h2>{f.title}</h2><p className="mt-2">{f.subtitle}</p></>}
      <div className={`grid gap-4 sm:grid-cols-2 ${compact ? "" : "mt-6"}`}>
        <label>{label(f.selectProduct)}
          <select name="productInterest" required value={product} onChange={event => setProduct(event.target.value)}>
            <option value="" disabled>{f.selectProduct}</option>
            {PRODUCT_INTERESTS.map(key => <option key={key} value={key}>{
              (f.products as Record<string, string>)[key] ?? products.find(item => item.slug === key)?.name[0] ?? "LVT Flooring"
            }</option>)}
          </select>
        </label>
        <label>{english ? "Request type" : f.label}
          <select name="intent" value={intent} onChange={event => setIntent(event.target.value)}>
            <option value="price">{english ? "Quote" : f.submit}</option>
            <option value="samples">{english ? "Samples" : dict.nav.getCatalog + " / Samples"}</option>
            <option value="catalog">{english ? "Catalog" : dict.nav.getCatalog}</option>
          </select>
        </label>
        {field("quantity", f.quantity, { maxLength: 120 })}
        {field("targetPort", f.targetPort, { maxLength: 120 })}
        {field("name", f.name, { required: true, autoComplete: "name", maxLength: 120 })}
        {field("company", f.company, { autoComplete: "organization", maxLength: 200 })}
        {field("email", f.email, { type: "email", autoComplete: "email", maxLength: 254, "aria-describedby": id + "-contact" })}
        {field("whatsapp", f.whatsapp, { type: "tel", autoComplete: "tel", maxLength: 32, "aria-describedby": id + "-contact" })}
        <p id={id + "-contact"} className="text-sm sm:col-span-2">{f.contactHint}</p>
        {field("country", f.country, { required: true, autoComplete: "country-name", maxLength: 100 })}
        <label>{label(f.selectCustomerType)}
          <select name="customerType" defaultValue="" required>
            <option value="" disabled>{f.selectCustomerType}</option>
            {CUSTOMER_TYPES.map(key => <option key={key} value={key}>{f.customerTypes[key]}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">{english ? "Order details" : f.messagePlaceholder}
          <textarea name="message" required rows={3} maxLength={4500} placeholder={f.messagePlaceholder} />
        </label>
      </div>
      <details>
        <summary>{english ? "Add specifications, timing or private label" : f.oemNeeded}</summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {english && field("specification", "SKU, dimensions or wear layer", { maxLength: 160 })}
          {english && field("purchaseWindow", "Target order date", { maxLength: 100 })}
          <label>{label(f.oemNeeded)}
            <select name="oemNeeded" defaultValue="">
              <option value="">—</option>
              <option value="yes">{f.oemOptions.yes}</option>
              <option value="no">{f.oemOptions.no}</option>
              <option value="unsure">{f.oemOptions.unsure}</option>
            </select>
          </label>
          {field("targetPrice", f.targetPrice, { maxLength: 80 })}
        </div>
      </details>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 opacity-0" />
      {status === "validation_error" && <div role="alert"><strong>{f.validationErrorTitle}</strong><p>{f.validationErrorMessage}</p></div>}
      {status === "delivery_failed" && <div role="alert">
        <strong>{f.deliveryFailedTitle}</strong><p>{f.deliveryFailedMessage}</p>
        <div className="brand-related">
          <a className="brand-text-link" href={getWhatsAppUrl(locale)} target="_blank" rel="noopener noreferrer">{f.contactWhatsApp}</a>
          <a className="brand-text-link" href={`mailto:${siteConfig.email}`}>{f.contactEmail}</a>
        </div>
      </div>}
      <noscript><a href={`mailto:${siteConfig.email}`}>{f.contactEmail}</a></noscript>
      <button type="submit" disabled={!ready || status === "submitting"} className="brand-action mt-4 disabled:opacity-60">
        {status === "submitting" ? f.submitting : f.submit}<span aria-hidden="true">→</span>
      </button>
      <p className="mt-3 text-xs">{f.privacyNote}</p>
    </form>
  );
}
