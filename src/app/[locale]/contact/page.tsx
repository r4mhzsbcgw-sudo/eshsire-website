import type { Metadata } from "next";
import { unstable_noStore as noStore } from "next/cache";
import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { ContactContent } from "@/components/pages/ContactContent";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo";

const ruContactTitle = "Оптовая заявка на SPC и LVT: каталог и образцы | ESHSIRE";
const ruContactDescription = "Запросите каталог, образцы или оптовый расчёт SPC и LVT. Укажите необходимый объём и город или порт поставки.";

// Probe only the public entry page. Never forward visitor details to the service.
async function russianEntry(product?: string) {
  if (process.env.VERCEL_ENV !== "production" || process.env.RU_LEAD_ENTRY_APPROVED !== "1") return null;
  const url = "https://lead-api.eshsire.com/?product=" + (product === "lvt-flooring" ? "lvt" : "spc");
  try {
    const options = { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(2500) } as const;
    const [ready, response] = await Promise.all([fetch(new URL("/ready", url), options), fetch(url, options)]);
    if (!ready.ok || (await ready.json()).ready !== true) return null;
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) return null;
    const body = await response.text();
    return body.includes('<form method="post">') && body.includes('name="product"') && body.includes('/form.js') ? url : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/contact",
    title: locale === "ru" ? ruContactTitle : dict.meta.seoTitles.contact,
    description: locale === "ru" ? ruContactDescription : dict.meta.pageDesc.contact,
  });
}

export default async function ContactPage({
  params, searchParams,
}: {
  params: { locale: string };
  searchParams?: { product?: string };
}) {
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  if (locale === "ru") {
    noStore();
    const topics: Record<string, string> = {
      "wall-panels":"Стеновые панели", "spc-flooring":"SPC", "lvt-flooring":"LVT",
      accessories:"Комплектующие", oem:"Собственная марка", "mixed-container":"Смешанная поставка",
    };
    const key = Object.keys(topics).find(name => name === searchParams?.product);
    const product = key ? topics[key] : "ESHSIRE";
    // The independent portal only supports flooring. Keep other topics in the email subject.
    const formUrl = !key || key === "spc-flooring" || key === "lvt-flooring" ? await russianEntry(key) : null;
    const subject = encodeURIComponent("Запрос каталога и оптовых цен — " + product);
    return (
    <article className="section-padding pt-32 sm:pt-36">
      <WebPageJsonLd locale="ru" path="/contact" name={ruContactTitle} description={ruContactDescription} />
      <BreadcrumbJsonLd locale="ru" path="/contact" />
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Путь к странице" className="mb-4 text-sm"><Link href="/ru" className="text-accent">Главная</Link> / Контакты</nav>
        <h1 className="text-3xl font-bold md:text-5xl">Каталог, образцы и оптовый расчёт</h1>
        <p className="mt-4 max-w-2xl text-industrial-light">{ruContactDescription}</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <section id="quote-form" className="glass-card scroll-mt-32 p-6">
            <h2 className="text-xl font-bold">Получить коммерческое предложение</h2>
            {formUrl ? <a className="mt-4 inline-block rounded bg-accent px-5 py-3 font-bold text-industrial-dark" rel="noreferrer" href={formUrl}>Открыть защищённую форму</a>
              : <><p className="mt-4 text-industrial-light">Для расчёта укажите в письме только тип покрытия или панелей, объём и город поставки. Не включайте персональные данные в текст письма.</p>
              <a className="mt-4 inline-block rounded bg-accent px-5 py-3 font-bold text-industrial-dark" href={`mailto:${siteConfig.email}?subject=${subject}`}>Запросить расчёт по почте</a></>}
          </section>
          <aside className="glass-card h-fit p-5">
            <h2 className="text-xl font-bold">Отдел продаж ESHSIRE</h2>
            <ul className="mt-4 space-y-4 break-words text-accent">
              <li><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></li>
              <li><a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" data-contact-location="ru_contact" className="inline-block py-2 text-accent hover:underline">WhatsApp · <bdi dir="ltr">{siteConfig.whatsappDisplay}</bdi></a></li>
            </ul>
            <p className="mt-4 text-sm text-industrial-light">Параметры, минимальный объём и сроки подтверждаем по выбранной позиции.</p>
          </aside>
        </div>
      </div>
    </article>
    );
  }
  const dict = await getDictionary(locale);

  return (
    <>
      <WebPageJsonLd
        locale={locale}
        path="/contact"
        name={dict.meta.seoTitles.contact}
        description={dict.meta.pageDesc.contact}
      />
      <BreadcrumbJsonLd locale={locale} path="/contact" />
      <ContactContent product={["spc-flooring", "lvt-flooring", "wall-panels"].find(item => item === searchParams?.product)} />
    </>
  );
}
