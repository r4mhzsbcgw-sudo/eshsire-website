import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { russianMetadata } from "@/components/pages/RussianEditorial";
import { Button } from "@/components/ui/Button";
import { WebPageJsonLd } from "@/components/seo/StructuredData";
import { ContactCTA } from "@/components/home/ContactCTA";
import { russianPages, ruQuote } from "@/content/russian-products";
import { lvtLocales } from "@/content/lvt-locales";
import { localizedRange } from "@/content/product-range";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { localizedPath } from "@/i18n/navigation";
import { pageUrl } from "@/lib/seo";
import options from "../../../../services/ru-leads/lvt-options.json";

const path = "/lvt-flooring";
const page = russianPages[path];

export function generateMetadata({ params: { locale } }: { params: { locale: string } }): Metadata {
  if (!isLocale(locale)) return {};
  if (locale === "ru") return russianMetadata(path, page, true);
  // Existing indexed LVT route and its hreflang set remain unchanged.
  return {title: localizedRange(locale)[1].label, description:lvtLocales[locale][6], alternates:{canonical:pageUrl(locale,path)}, robots:{index:false,follow:true}};
}

export default async function LvtPage({ params: { locale } }: { params: { locale: string } }) {
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const ru = locale === "ru";
  const [installation,thickness,wear,dimensions,finishes,question,confirm,caption,...types] = lvtLocales[locale];
  const title = ru ? page.heading ?? page.title : localizedRange(locale)[1].label;
  const quote = ru ? ruQuote("lvt-flooring","price") : localizedPath(locale,"/contact#quote-form");
  const numbers = (values: string[]) => values.map(value => new Intl.NumberFormat(locale).format(Number(value))).join(" / ");

  return <>
    <WebPageJsonLd locale={locale} path={path} name={title} description={ru ? page.description : confirm}/>
    <article data-product-detail="lvt">
      <section className="section-padding border-b border-white/10 bg-industrial-slate/30 pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="section-label">ESHSIRE / LVT</p>
            <h1 className="section-heading">{title}</h1>
            <p className="mt-5 max-w-2xl text-lg text-industrial-light">{ru ? page.description : confirm}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href={quote} variant="primary">{dict.common.requestQuote}</Button>
              <Button href={ru ? ruQuote("lvt-flooring","samples") : quote} variant="outline">{dict.common.getSamples}</Button>
            </div>
          </div>
          <figure className="rounded-2xl border border-white/15 bg-industrial-dark p-5 text-center sm:p-8">
            <svg viewBox="0 0 520 260" className="mx-auto w-full max-w-xl" aria-hidden="true">
              <path d="M30 143 323 78 488 147 198 221Z" fill="#344454" stroke="#718395" strokeWidth="2"/>
              <path d="M30 122 323 57 488 126 198 200Z" fill="#8c5638" stroke="#b88761" strokeWidth="2"/>
              <path d="M30 101 323 36 488 105 198 179Z" fill="#e4ad7b" stroke="#f4d1a9" strokeWidth="2"/>
              <path d="M78 101 319 48 446 102M113 121 351 65M150 139 398 81" stroke="#6f472f" opacity=".6" fill="none" strokeWidth="2"/>
            </svg>
            <figcaption className="text-sm text-industrial-light">{caption}</figcaption>
          </figure>
        </div>
      </section>
      <section id="lvt-installation" className="section-padding scroll-mt-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="section-heading">{installation}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {options.installations.map((entry,index) => <li key={entry.id} data-installation={entry.id} className="border-t-2 border-accent/80 bg-industrial-slate/40 p-5">
              <p aria-hidden="true" className="font-mono text-sm text-accent">0{index+1}</p>
              <h3 className="mt-3 text-lg font-semibold">{ru ? entry.label : types[index]}</h3>
              {ru && <p className="mt-2 text-sm leading-relaxed text-industrial-light">{entry.guidance}</p>}
            </li>)}
          </ol>
        </div>
      </section>
      <section id="lvt-specifications" className="section-padding scroll-mt-24 bg-white/5">
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-2">
          <div>
            <h2 className="section-heading">{dict.meta.pages.spcSpecs.replace(/\bSPC\b/gi,"LVT")}</h2>
            <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
              <div className="grid gap-2 py-4 sm:grid-cols-2"><dt>{thickness}</dt><dd className="font-semibold text-accent"><bdi>{numbers(options.thicknesses)} mm</bdi></dd></div>
              <div className="grid gap-2 py-4 sm:grid-cols-2"><dt>{wear}</dt><dd className="font-semibold text-accent"><bdi>{numbers(options.wearLayerExamples)} mm</bdi></dd></div>
            </dl>
            <p className="mt-4 text-industrial-light">{confirm}</p>
          </div>
          <div>
            <h2 className="section-heading">{dimensions}</h2>
            <p className="mt-6 text-lg font-semibold">{finishes}</p>
            <p className="mt-3 text-industrial-light">{ru ? page.sections[7][1] : confirm}</p>
          </div>
        </div>
      </section>
      <section className="section-padding">
        <div className="mx-auto max-w-7xl">
          {ru && <div className="mb-12 grid gap-6 md:grid-cols-3">{[page.sections[6], ...page.sections.slice(8)].map(([heading,body]) => <div key={heading} className="border-t border-accent/60 pt-4"><h2 className="text-xl font-bold">{heading}</h2><p className="mt-4 text-industrial-light">{body}</p></div>)}</div>}
          <h2 className="text-2xl font-bold">{dict.nav.faq}</h2>
          {(ru ? page.faq ?? [] : [[question, confirm]]).map(([q,a]) => <details key={q} className="mt-4 rounded border border-white/15 p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-industrial-light">{a}</p></details>)}
          <nav className="mt-8 flex flex-wrap items-center gap-5">
            <Button href={quote} variant="primary">{dict.common.requestQuote}</Button>
            <Link href={localizedPath(locale,"/spc-flooring")} className="text-accent hover:underline">{dict.nav.spcFlooring}</Link>
            <Link href={localizedPath(locale,"/certifications")} className="text-accent hover:underline">{dict.nav.certifications}</Link>
          </nav>
        </div>
      </section>
    </article>
    <ContactCTA />
  </>;
}
