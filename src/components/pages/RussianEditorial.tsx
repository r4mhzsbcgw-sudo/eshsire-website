import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { buildPageMetadata, pageUrl } from "@/lib/seo";
import { ruQuote, type RussianPage } from "@/content/russian-products";
import { parseInquirySourcePage } from "@/lib/inquiries/source-pages";

export function russianMetadata(path: string, page: RussianPage, singleLanguage = false) {
  const metadata = buildPageMetadata({ locale: "ru", path, title: page.title.includes("ESHSIRE") ? page.title : page.title + " | ESHSIRE", description: page.description, ogImage: page.image?.src });
  if (!singleLanguage) return metadata;
  // No fabricated alternates or generic SPC imagery on Russian-only routes.
  return { ...metadata, alternates: { canonical: pageUrl("ru", path), languages: { ru: pageUrl("ru", path) } }, openGraph: { ...metadata.openGraph, images: [] }, twitter: { ...metadata.twitter, images: [] } };
}

export function RussianEditorial({ page, path }: { page: RussianPage; path: string }) {
  const heading = page.heading ?? page.title;
  const from = parseInquirySourcePage(path.slice(1));
  const url = pageUrl("ru", path);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", name: heading, description: page.description, url, inLanguage: "ru" },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: pageUrl("ru", "") },
        { "@type": "ListItem", position: 2, name: heading, item: url },
      ] },
    ],
  };
  return (
    <article className="section-padding pt-32 sm:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Путь к странице" className="mb-5 text-sm text-industrial-light">
          <Link href="/ru" className="hover:text-accent">Главная</Link> / <span aria-current="page">{heading}</span>
        </nav>
        <div className={page.image ? "grid items-center gap-8 md:grid-cols-2" : "max-w-3xl"}>
          <div>
            <p className="section-label">ESHSIRE</p>
            <h1 className="mt-2 text-3xl font-bold md:text-5xl">{heading}</h1>
            <p className="mt-5 leading-relaxed text-industrial-light md:text-lg">{page.description}</p>
            {path !== "/privacy" && <div className="mt-6 flex flex-wrap gap-3">
              <Button href={ruQuote(page.product, undefined, from)} variant="primary">Получить каталог и оптовый расчёт</Button>
              {page.product && <Button href={ruQuote(page.product, "samples", from)} variant="outline">Получить образцы</Button>}
            </div>}
          </div>
          {page.image && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10">
              <Image src={page.image.src} alt={page.image.alt} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
            </div>
          )}
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {page.sections.map(([heading, copy], index) => <section key={heading} id={page.sectionIds?.[index]} className="glass-card scroll-mt-28 p-5 md:p-7">
            <h2 className="text-xl font-bold">{heading}</h2>
            <p className="mt-3 leading-relaxed text-industrial-light">{copy}</p>
          </section>)}
        </div>
        {page.faq && <section className="mt-12">
          <h2 className="text-2xl font-bold">Частые вопросы</h2>
          {page.faq.map(([question, answer]) => <details key={question} className="mt-4 rounded-lg border border-white/10 p-4">
            <summary className="cursor-pointer font-semibold">{question}</summary>
            <p className="mt-3 text-industrial-light">{answer}</p>
          </details>)}
        </section>}
        {page.links && <nav aria-label="Полезные ссылки" className="mt-10 flex flex-wrap gap-x-5 gap-y-3">
          {page.links.map(([href, label]) => <Link key={href} href={href} className="text-accent hover:underline">{label}</Link>)}
        </nav>}
        {page.product && <div className="mt-10"><Button href={ruQuote(page.product, "price", from)} variant="primary">Запросить цену</Button></div>}
      </div>
    </article>
  );
}
