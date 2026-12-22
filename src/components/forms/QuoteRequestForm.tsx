"use client";

import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { siteConfig } from "@/lib/config";
import { trackEvent } from "@/lib/analytics";
import { CUSTOMER_TYPES, PRODUCT_INTERESTS } from "@/lib/inquiries/types";
import { productInterestLabel } from "@/lib/inquiries/product-labels";
import { getSubmissionAttribution } from "@/lib/inquiries/attribution";

type QuoteRequestFormProps = {
  sourcePage?: string;
  id?: string;
  compact?: boolean;
  product?: string;
};

type FormOutcome = "idle" | "submitting" | "success" | "validation_error" | "delivery_failed";

export function QuoteRequestForm({
  sourcePage = "website",
  id = "quote-form",
  compact = false,
  product,
}: QuoteRequestFormProps) {
  const { locale, dict, russianMirror, russianLeadOrigin } = useLocale();
  const pathname = usePathname();
  const f = dict.contact.quoteForm;
  const [status, setStatus] = useState<FormOutcome>("idle");
  const started = useRef(false);
  const pending = useRef(false);
  const submission = useRef<{payload:string;key:string} | null>(null);
  const eventContext = {
    page_path: pathname,
    language: locale,
    cta_location: compact ? "quote_form_compact" : "quote_form",
  };

  // Until the separately approved Russia-local intake is ready, do not solicit personal data.
  if(russianMirror&&russianLeadOrigin){
    const target=new URL(russianLeadOrigin);if(PRODUCT_INTERESTS.some(p=>p===product))target.searchParams.set("product",product!);
    return <section id={id} className="glass-card scroll-mt-28 p-6" data-ru-intake-independent><h3 className="text-xl font-bold text-white">Запросить расчёт</h3><p className="mt-3 text-industrial-light">Перейдите к отдельной форме заявок для России.</p><a href={target.href} className="mt-4 inline-block bg-accent px-5 py-3 font-semibold text-industrial-dark">Открыть форму</a></section>;
  }
  if (russianMirror) return (
    <section id={id} data-ru-intake-closed className="glass-card scroll-mt-28 p-6" aria-label="Приём заявок">
      <h3 className="text-xl font-bold text-white">Приём заявок временно недоступен</h3>
      <p className="mt-3 text-industrial-light">Онлайн-форма закрыта. Общие вопросы о продукции можно направить на <a className="text-accent underline" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p>
    </section>
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current || status === "success") return;
    setStatus("submitting");

    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const whatsapp = String(data.get("whatsapp") ?? "").trim();

    if (!email && !whatsapp) {
      trackEvent("lead_form_validation_error", eventContext);
      setStatus("validation_error");
      return;
    }
    pending.current = true;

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
      sourcePage,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
      ...getSubmissionAttribution(locale),
    };

    // Older embedded browsers may lack AbortSignal.timeout.
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    const serialized=JSON.stringify(payload);
    if(submission.current?.payload!==serialized)submission.current={payload:serialized,key:typeof crypto.randomUUID==="function"?crypto.randomUUID():""};
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", ...(submission.current.key?{"Idempotency-Key":submission.current.key}:{}) },
        body: serialized,
      });
      const json = (await res.json()) as { ok?: boolean; received?: boolean; duplicate?: boolean; test?: boolean; userMessage?: string; conversionEligible?: boolean };

      if (json.userMessage === "validation_error" || res.status === 400) {
        trackEvent("lead_form_validation_error", eventContext);
        setStatus("validation_error");
        return;
      }

      // An HTTP 200 alone also covers silently discarded honeypot submissions.
      const acknowledged = json.received === true || json.duplicate === true;
      if (!res.ok || json.ok !== true || json.userMessage !== "success" || !acknowledged) {
        trackEvent("lead_form_delivery_failed", eventContext);
        // Browser autofill can populate a hidden website field. Allow a clean retry.
        const trap = form.elements.namedItem("website");
        if (trap instanceof HTMLInputElement) trap.value = "";
        setStatus("delivery_failed");
        return;
      }

      const markedTest=json.test===true || /^\s*\[TEST\]/i.test(String(payload.message??""));
      if (json.received === true && json.duplicate !== true && json.conversionEligible === true && !markedTest) {
        trackEvent("generate_lead", {
          page_path: pathname,
          language: locale,
          cta_location: compact ? "quote_form_compact" : "quote_form",
          product_interest: productInterest,
          source_page: sourcePage,
          source_article: /^\/[a-z]{2}\/blog\/[a-z0-9-]+$/.test(sourcePage) ? sourcePage : undefined,
        });
      }

      setStatus("success");
      form.reset();
    } catch {
      trackEvent("lead_form_delivery_failed", eventContext);
      setStatus("delivery_failed");
    } finally {
      pending.current = false;
      window.clearTimeout(timer);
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
          onClick={() => { submission.current=null; setStatus("idle"); }}
          className="mt-6 text-sm font-semibold text-accent hover:underline"
        >
          {f.submitAnother}
        </button>
      </div>
    );
  }

  return (
    <form data-inquiry-form method="post" action="/api/inquiries" id={id} onSubmit={handleSubmit}
      onFocus={() => { if (!started.current) { started.current = true; trackEvent("lead_form_start", eventContext); } }}
      onInvalid={() => trackEvent("lead_form_validation_error", eventContext)}
      className={`relative scroll-mt-28 glass-card ${compact ? "p-5 md:p-6" : "p-6 md:p-8"}`}>
      <noscript><a className="underline" href={`mailto:${siteConfig.email}`}>{f.contactEmail} · {siteConfig.email}</a></noscript>
      {!compact && (
        <>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">{f.label}</p>
          <h3 className="mt-2 text-xl font-bold text-white md:text-2xl">{f.title}</h3>
          <p className="mt-2 text-sm text-industrial-mist">{f.subtitle}</p>
        </>
      )}

      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${compact ? "mt-0" : "mt-6"}`}>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.name}</span><input name="name" aria-label={f.name} required className={inputClass} autoComplete="name" /></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.company}</span><input name="company" aria-label={f.company} className={inputClass} autoComplete="organization" /></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.email}</span><input name="email" aria-label={f.email} type="email" className={inputClass} autoComplete="email" /></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.whatsapp}</span><input name="whatsapp" aria-label={f.whatsapp} className={inputClass} autoComplete="tel" /></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.country}</span><input name="country" aria-label={f.country} required className={inputClass} autoComplete="country-name" /></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.selectCustomerType}</span><select name="customerType" aria-label={f.selectCustomerType} required className={selectClass} defaultValue="">
          <option value="" disabled className="bg-industrial-dark">
            {f.selectCustomerType}
          </option>
          {CUSTOMER_TYPES.map((key) => (
            <option key={key} value={key} className="bg-industrial-dark">
              {f.customerTypes[key]}
            </option>
          ))}
        </select></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.selectProduct}</span><select name="productInterest" aria-label={f.selectProduct} required className={selectClass} defaultValue={PRODUCT_INTERESTS.find(item => item === product) ?? ""}>
          <option value="" disabled className="bg-industrial-dark">
            {f.selectProduct}
          </option>
          {PRODUCT_INTERESTS.map((key) => (
            <option key={key} value={key} className="bg-industrial-dark">
              {productInterestLabel(key, locale, f.products, f.selectProduct)}
            </option>
          ))}
        </select></label>
      </div>
      <details className="mt-4 rounded-lg border border-white/10 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-industrial-light">{f.quantity} / {f.targetPort} / OEM</summary>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.quantity}</span><input name="quantity" aria-label={f.quantity} className={inputClass} /></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.targetPort}</span><input name="targetPort" aria-label={f.targetPort} className={inputClass} /></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.oemNeeded}</span><select name="oemNeeded" aria-label={f.oemNeeded} className={selectClass} defaultValue="">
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
        </select></label>
        <label className="block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.targetPrice}</span><input name="targetPrice" aria-label={f.targetPrice} className={inputClass} /></label>
        </div>
      </details>
      <p className="mt-3 text-xs text-industrial-mist">{f.contactHint}</p>
      <label className="mt-4 block space-y-1.5 text-sm text-industrial-light"><span className="block">{f.messagePlaceholder}</span>
      <textarea
        name="message" aria-label={f.messagePlaceholder}
        required
        rows={compact ? 3 : 4}
       
        className={inputClass}
      /></label>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
      />
      {(status === "validation_error" || status === "delivery_failed") && (
        <div role="alert" className="mb-4 text-sm text-amber-200">
          <strong>{status === "validation_error" ? f.validationErrorTitle : f.deliveryFailedTitle}</strong>
          <p>{status === "validation_error" ? f.validationErrorMessage : f.deliveryFailedMessage}</p>
          <a href={`mailto:${siteConfig.email}`} className="underline">{siteConfig.email}</a>
          <div><a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" data-contact-location="inquiry_failure" className="inline-block py-2 text-accent hover:underline">WhatsApp · <bdi dir="ltr">{siteConfig.whatsappDisplay}</bdi></a></div>
        </div>
      )}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-4 w-full bg-accent py-3.5 text-sm font-bold uppercase tracking-wider text-industrial-dark transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:px-10"
      >
        {status === "submitting" ? f.submitting : f.submit}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-industrial-mist">{f.privacyNote}</p>
    </form>
  );
}
