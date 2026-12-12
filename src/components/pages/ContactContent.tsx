"use client";

import { QuoteRequestForm } from "@/components/forms/QuoteRequestForm";
import { useLocale } from "@/context/LocaleContext";
import { getWhatsAppUrl, siteConfig } from "@/lib/config";
import { Action, Masthead } from "@/components/brand/Editorial";

export function ContactContent() {
  const { locale, dict } = useLocale();
  const d = dict.contact;
  return <div className="brand-surface">
    <Masthead label="ESHSIRE" title={dict.meta.headings.contact} description={d.heroSubtitle} />
    <section className="brand-section brand-wrap brand-contact">
      <aside className="brand-contact__sidebar">
        <h2>{d.getInTouch}</h2>
        <p>{d.formDesc.replace("{name}", siteConfig.contactPerson)}</p>
        <a className="brand-text-link" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        <div className="brand-actions"><Action href={getWhatsAppUrl(locale)} secondary external>WhatsApp</Action></div>
      </aside>
      <QuoteRequestForm sourcePage="contact-page" id="quote-form" />
    </section>
  </div>;
}
