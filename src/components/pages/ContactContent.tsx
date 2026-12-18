"use client";

import { PageHero } from "@/components/ui/PageHero";
import { QuoteRequestForm } from "@/components/forms/QuoteRequestForm";
import { FadeIn } from "@/components/motion/FadeIn";
import { useLocale } from "@/context/LocaleContext";
import { siteConfig } from "@/lib/config";
import { contactImages } from "@/lib/images";

export function ContactContent({ product, sourcePage = "contact-page" }: { product?: string; sourcePage?: string }) {
  const { locale, dict } = useLocale();
  const d = dict.contact;
  const formDesc = d.formDesc.replace("{name}", siteConfig.contactPerson);

  return (
    <>
      <PageHero title={dict.meta.headings.contact} subtitle={d.heroSubtitle} image={contactImages.hero} />
      <section className="section-padding">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <FadeIn>
            <p className="section-label">{d.getInTouch}</p>
            <h2 className="section-heading">{d.sendInquiry}</h2>
            <p className="mt-4 text-industrial-light">{formDesc}</p>
            <div className="mt-8 space-y-4">
              <div className="glass-card p-4">
                <p className="text-xs uppercase tracking-wider text-industrial-mist">{dict.common.contactPerson}</p>
                <p className="mt-1 font-semibold">{siteConfig.contactPerson}</p>
              </div>
              <div className="glass-card p-4">
                <p className="text-xs uppercase tracking-wider text-industrial-mist">{dict.common.email}</p>
                <a href={`mailto:${siteConfig.email}`} className="mt-1 block font-semibold hover:text-accent">{siteConfig.email}</a>
                <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" data-contact-location="contact" className="inline-block py-2 text-accent hover:underline">WhatsApp · <bdi dir="ltr">{siteConfig.whatsappDisplay}</bdi></a>
              </div>
            </div>
          </FadeIn>
          <FadeIn delay={0.15} className={locale === "ru" ? "order-first lg:order-none" : undefined}>
            <QuoteRequestForm key={`${product ?? ""}:${sourcePage}`} product={product} sourcePage={sourcePage} id="quote-form" />
          </FadeIn>
        </div>
      </section>
    </>
  );
}
