"use client";

import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { getSalesEmailUrl, siteConfig } from "@/lib/config";

export function ContactCTA() {
  const { locale, dict } = useLocale();
  const c = dict.home.cta;

  const btnBase =
    "inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold uppercase tracking-wider transition-all duration-300";

  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-industrial-gradient" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(245,158,11,0.12)_0%,_transparent_60%)]" />
      <div className="relative mx-auto max-w-4xl px-6 text-center md:px-12">
        <FadeIn>
          <h2 className="text-5xl font-bold tracking-tight">{c.title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-industrial-light">{c.description}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={getSalesEmailUrl()}
              data-contact-location="final_cta"
              className={`${btnBase} border border-accent bg-accent text-industrial-dark hover:bg-white`}
            >
              {dict.common.email}
            </a>
            <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer"
              data-contact-location="final_cta_whatsapp"
              className={`${btnBase} border border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20`}>
              WhatsApp
            </a>
            <Link
              href={localizedPath(locale, "/contact")}
              data-contact-location="final_cta_inquiry"
              className={`${btnBase} border border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20`}
            >
              {dict.common.sendInquiry}
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
