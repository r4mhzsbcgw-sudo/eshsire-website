"use client";

import { FadeIn } from "@/components/motion/FadeIn";
import { QuoteRequestForm } from "@/components/forms/QuoteRequestForm";
import { useLocale } from "@/context/LocaleContext";
import Link from "next/link";

export function QuoteRequestSection() {
  const { locale, dict } = useLocale();
  const q = dict.home.quoteSection;

  return (
    <section id="get-quote" className="section-padding bg-industrial-dark" aria-labelledby="quote-section-heading">
      <div className="mx-auto max-w-7xl">
        <FadeIn className="mx-auto max-w-3xl text-center">
          <p className="section-label">{q.label}</p>
          <h2 id="quote-section-heading" className="section-heading">
            {q.title}
          </h2>
          <p className="mt-4 text-base text-industrial-light md:text-lg">{q.description}</p>
        </FadeIn>
        <FadeIn delay={0.1} className="mx-auto mt-10 max-w-3xl">
          {locale === "ru" ? (
            <div className="text-center"><Link className="inline-flex rounded bg-accent px-6 py-3 font-semibold text-industrial-dark" href="/ru/contact#quote-form">{dict.common.requestQuote}</Link></div>
          ) : locale === "en" || locale === "zh" ? (
            <QuoteRequestForm sourcePage="homepage-quote" compact />
          ) : (
            <details className="text-center">
              <summary className="inline-flex cursor-pointer list-none rounded bg-accent px-6 py-3 font-semibold text-industrial-dark">{dict.common.requestQuote}</summary>
              <div className="mt-5 text-start">
                <QuoteRequestForm sourcePage="homepage-quote" compact />
              </div>
            </details>
          )}
        </FadeIn>
      </div>
    </section>
  );
}
