import type { Metadata } from "next";
import { unstable_noStore as noStore } from "next/cache";
import Link from "next/link";
import { getWhatsAppUrl, siteConfig } from "@/lib/config";
import { ContactContent } from "@/components/pages/ContactContent";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo";

const ruContactTitle = "Оптовая заявка на SPC и LVT: каталог и образцы | ESHSIRE";
const ruContactDescription = "Запросите каталог, образцы или оптовый расчёт SPC и LVT. Укажите необходимый объём и город или порт поставки.";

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
    const formUrl=process.env.VERCEL_ENV === "production" && process.env.RU_LEAD_ENTRY_APPROVED === "1"
      ? "https://lead-api.eshsire.com/?product=" + (searchParams?.product === "lvt-flooring" ? "lvt" : "spc") : null;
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
              : <p className="mt-4 text-industrial-light">Онлайн-приём заявок пока закрыт. Не отправляйте персональные данные до согласования канала связи.</p>}
          </section>
          <aside className="glass-card h-fit p-5">
            <h2 className="text-xl font-bold">Отдел продаж ESHSIRE</h2>
            <ul className="mt-4 space-y-4 break-words text-accent">
              <li><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></li>
              <li><a href={getWhatsAppUrl("ru")} target="_blank" rel="noopener noreferrer">Написать в WhatsApp</a></li>
              <li><a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}>{siteConfig.phone}</a></li>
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
      <ContactContent />
    </>
  );
}
