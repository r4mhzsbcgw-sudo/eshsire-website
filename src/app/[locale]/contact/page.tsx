import type { Metadata } from "next";
import { Suspense } from "react";
import { unstable_noStore as noStore } from "next/cache";
import { Action, Masthead } from "@/components/brand/Editorial";
import { RussianInquiryForm } from "@/components/forms/RussianInquiryForm";
import { russianReceiver } from "@/lib/inquiries/russian-receiver";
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
    const preview = process.env.VERCEL_ENV !== "production";
    const isolatedForm = preview && Boolean(russianReceiver());
    const product = searchParams?.product;
    const liveCategory = product === "lvt-flooring" || product?.endsWith("-lvt") ? "lvt"
      : !product || product === "spc-flooring" ? "spc" : null;
    const liveForm = !preview && process.env.RU_LEAD_ENTRY_APPROVED === "1" && liveCategory
      ? `https://lead-api.eshsire.com/?product=${liveCategory}` : null;
    return <div className="brand-surface">
      <WebPageJsonLd locale="ru" path="/contact" name={ruContactTitle} description={ruContactDescription} />
      <BreadcrumbJsonLd locale="ru" path="/contact" />
      <Masthead label="ESHSIRE" title="Каталог, образцы и оптовый расчёт" description={ruContactDescription} />
      <section className="brand-wrap brand-section brand-contact">
        <aside className="brand-contact__sidebar">
          <h2>Отдел продаж ESHSIRE</h2>
          <p>Параметры, минимальный объём и сроки подтверждаем по выбранной позиции.</p>
          <a href={`mailto:${siteConfig.email}`} className="brand-text-link">{siteConfig.email}</a>
          <div className="brand-actions"><Action href={getWhatsAppUrl("ru")} secondary external>WhatsApp</Action></div>
        </aside>
        <div>
          {isolatedForm ? <Suspense fallback={<p id="quote-form">Загрузка формы…</p>}>
            <RussianInquiryForm preview available />
          </Suspense> : <section id="quote-form" className="brand-form">
            <h2>Получить коммерческое предложение</h2>
            {liveForm ? <div className="brand-actions"><Action href={liveForm} external>Открыть защищённую форму</Action></div>
              : <p className="mt-3">Для запроса по этой позиции свяжитесь с отделом продаж.</p>}
          </section>}
        </div>
      </section>
    </div>;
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
