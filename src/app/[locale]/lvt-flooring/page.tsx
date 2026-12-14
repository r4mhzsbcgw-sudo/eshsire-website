import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { WebPageJsonLd } from "@/components/seo/StructuredData";
import { ContactCTA } from "@/components/home/ContactCTA";
import { russianPages, ruQuote } from "@/content/russian-products";
import { lvtLocales } from "@/content/lvt-locales";
import { localizedRange } from "@/content/product-range";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { localizedPath } from "@/i18n/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { getLvtBuyingGuide } from "@/content/lvt-buying-guide";
import { lvtFlooringImages } from "@/lib/images";
import options from "../../../../services/ru-leads/lvt-options.json";

const path = "/lvt-flooring";
const page = russianPages[path];

const lvtDiagramCaptions = {
  en: "Illustrative reference for self-adhesive LVT only. Actual construction, dimensions and packing must be confirmed for the selected model.",
  zh: "仅作为自粘式 LVT 结构示意参考。实际结构、尺寸及包装须以所选型号确认为准。",
  ru: "Иллюстрация только для самоклеящегося LVT. Фактическую конструкцию, размеры и упаковку необходимо подтвердить для выбранной модели.",
} as const;

const lvtApplicationTitles = {
  en: "LVT Installation Examples",
  zh: "LVT 铺装示例",
  ru: "Примеры укладки LVT",
  it: "Esempi di posa LVT",
  es: "Ejemplos de instalación de LVT",
  de: "LVT-Verlegebeispiele",
  fr: "Exemples de pose du LVT",
  pt: "Exemplos de instalação de LVT",
  ar: "أمثلة على تركيب أرضيات LVT",
  tr: "LVT döşeme örnekleri",
  th: "ตัวอย่างการติดตั้งพื้น LVT",
  vi: "Ví dụ thi công sàn LVT",
  ja: "LVTの施工例",
  ko: "LVT 시공 사례",
  id: "Contoh pemasangan LVT",
  he: "דוגמאות להתקנת LVT",
} as const;

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;

  const {
    locale
  } = params;

  if (!isLocale(locale)) return {};
  const guide = getLvtBuyingGuide(locale);
  const title = guide?.title ?? (locale === "ru" ? page.title : localizedRange(locale)[1].label);
  const description = guide?.description ?? (locale === "ru" ? page.description : lvtLocales[locale][6]);
  return buildPageMetadata({ locale, path, title, description });
}

export default async function LvtPage(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;

  const {
    locale
  } = params;

  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const ru = locale === "ru";
  const [installation,thickness,wear,dimensions,finishes,question,confirm,,...types] = lvtLocales[locale];
  const guide = getLvtBuyingGuide(locale);
  const title = ru ? "Виниловые покрытия LVT / LVP для оптовой закупки" : locale === "en" ? "LVT / LVP Vinyl Flooring" : locale === "zh" ? "LVT / LVP 塑胶地板" : guide?.title.split(" | ")[0] ?? localizedRange(locale)[1].label;
  const description = guide?.description ?? (ru ? page.description : confirm);
  const faq = guide?.faq ?? [[question,confirm]];
  const hero = lvtFlooringImages.hero;
  const mediaLocale = locale === "zh" || locale === "ru" ? locale : "en";
  const faqSchema = {"@context":"https://schema.org","@type":"FAQPage",inLanguage:locale,mainEntity:faq.map(([name,text])=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text}}))};
  const quote = ru ? ruQuote("lvt-flooring","price") : localizedPath(locale,"/contact#quote-form");
  const numbers = (values: string[]) => values.map(value => new Intl.NumberFormat(locale).format(Number(value))).join(" / ");

  return (
    <>
      <WebPageJsonLd locale={locale} path={path} name={title} description={description}/>
      {guide && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema).replace(/</g,"\\u003c")}}/>}
      <article data-product-detail="lvt">
        <section className="section-padding border-b border-white/10 bg-industrial-slate/30 pt-36">
          <div className={`mx-auto grid max-w-7xl items-center gap-10 ${hero ? "lg:grid-cols-2" : ""}`}>
            <div>
              <p className="section-label">ESHSIRE / LVT</p>
              <h1 className="section-heading">{title}</h1>
              <p className="mt-5 max-w-2xl text-lg text-industrial-light">{description}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href={quote} variant="primary">{dict.common.requestQuote}</Button>
                <Button href={ru ? ruQuote("lvt-flooring","samples") : quote} variant="outline">{dict.common.getSamples}</Button>
              </div>
            </div>
            {hero && <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/15">
              <Image src={hero.src} alt={hero.alt[mediaLocale]} fill priority className="object-contain" sizes="(max-width:1023px) 100vw, 50vw" />
            </figure>}
          </div>
        </section>
        <section id="lvt-installation" className="section-padding scroll-mt-24">
          <div className="mx-auto max-w-7xl">
            <h2 className="section-heading">{installation}</h2>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {options.installations.map((entry,index) => <li key={entry.id} data-installation={entry.id} className="border-t-2 border-accent/80 bg-industrial-slate/40 p-5">
                <p aria-hidden="true" className="font-mono text-sm text-accent">0{index+1}</p>
                <h3 className="mt-3 text-lg font-semibold">{ru ? entry.label : types[index]}</h3>
                {(guide || ru) && <p className="mt-2 text-sm leading-relaxed text-industrial-light">{guide?.installation[index] ?? entry.guidance}</p>}
              </li>)}
            </ol>
          </div>
        </section>
        <section id="lvt-specifications" className="section-padding scroll-mt-24 bg-white/5">
          <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-2">
            <div>
              <h2 className="section-heading">{guide?.specs ?? thickness+" / "+wear}</h2>
              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                <div className="grid gap-2 py-4 sm:grid-cols-2"><dt>{thickness}</dt><dd className="font-semibold text-accent"><bdi>{numbers(options.thicknesses)} mm</bdi></dd></div>
                <div className="grid gap-2 py-4 sm:grid-cols-2"><dt>{wear}</dt><dd className="font-semibold text-accent"><bdi>{numbers(options.wearLayerExamples)} mm</bdi></dd></div>
                <div className="grid gap-2 py-4 sm:grid-cols-2"><dt>{installation}</dt><dd>{types.join(" · ")}</dd></div>
                <div className="grid gap-2 py-4 sm:grid-cols-2"><dt>{dimensions}</dt><dd>{confirm}</dd></div>
              </dl>
              <p className="mt-4 text-industrial-light">{confirm}</p>
            </div>
            <div>
              <h2 className="section-heading">{dimensions}</h2>
              <p className="mt-6 text-lg font-semibold">{finishes}</p>
              <p className="mt-3 text-industrial-light">{guide?.sections[1][1] ?? confirm}</p>
            </div>
          </div>
        </section>
        {(["product","diagram","application"] as const).map(kind=>{
          const images=lvtFlooringImages.gallery.filter(item=>item.kind===kind);
          if(!images.length) return null;
          const heading=kind==="application"?lvtApplicationTitles[locale]:kind==="diagram"?installation:finishes;
          return <section key={kind} className="section-padding border-t border-white/10">
            <div className="mx-auto max-w-7xl">
              <h2 className="section-heading">{heading}</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {images.map(item=><figure key={item.src} className="overflow-hidden rounded-xl border border-white/15">
                  <div className="relative aspect-[4/3]"><Image src={item.src} alt={item.alt[mediaLocale]} fill className="object-contain" sizes="(max-width:639px) 100vw, (max-width:1023px) 50vw, 33vw" /></div>
                  {kind==="diagram"&&<figcaption className="p-3 text-sm leading-relaxed text-industrial-light">{lvtDiagramCaptions[mediaLocale]}</figcaption>}
                </figure>)}
              </div>
            </div>
          </section>;
        })}
        <section className="section-padding">
          <div className="mx-auto max-w-7xl">
            {guide && <div data-lvt-buying-guide className="mb-14 space-y-8">{guide.sections.filter((_,i)=>i!==1).map(([heading,body]) => <section key={heading} className="grid max-w-5xl gap-3 border-t border-white/15 pt-6 md:grid-cols-[1fr_2fr] md:gap-8"><h2 className="text-xl font-bold">{heading}</h2><p className="leading-relaxed text-industrial-light">{body}</p></section>)}</div>}
            <h2 className="text-2xl font-bold">{dict.nav.faq}</h2>
            {faq.map(([q,a]) => <details key={q} className="mt-4 rounded border border-white/15 p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-industrial-light">{a}</p></details>)}
            <nav className="mt-8 flex flex-wrap items-center gap-5">
              <Button href={quote} variant="primary">{dict.common.requestQuote}</Button>
              <Link href={localizedPath(locale,"/spc-flooring")} className="text-accent hover:underline">{dict.nav.spcFlooring}</Link>
              <Link href={localizedPath(locale,"/certifications")} className="text-accent hover:underline">{dict.nav.certifications}</Link>
              <Link href={localizedPath(locale,"/oem-service")} className="text-accent hover:underline">{dict.nav.oemService}</Link>
              <Link href={localizedPath(locale,"/accessories")} className="text-accent hover:underline">{dict.nav.accessories}</Link>
            </nav>
          </div>
        </section>
      </article>
      <ContactCTA />
    </>
  );
}
