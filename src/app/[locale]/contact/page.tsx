import type { Metadata } from "next";
import { ContactContent } from "@/components/pages/ContactContent";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo";
import { PRODUCT_INTERESTS } from "@/lib/inquiries/types";

const ruContactTitle = "Оптовая заявка на SPC и LVT: каталог и образцы | ESHSIRE";
const ruContactDescription = "Запросите каталог, образцы или оптовый расчёт SPC и LVT. Укажите необходимый объём и город или порт поставки.";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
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

export default async function ContactPage(
  props: {
    params: Promise<{ locale: string }>;
    searchParams?: Promise<{ product?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);

  return (
    <>
      <WebPageJsonLd
        locale={locale}
        path="/contact"
        name={locale === "ru" ? ruContactTitle : dict.meta.seoTitles.contact}
        description={locale === "ru" ? ruContactDescription : dict.meta.pageDesc.contact}
      />
      <BreadcrumbJsonLd locale={locale} path="/contact" />
      <ContactContent product={PRODUCT_INTERESTS.find(item => item === searchParams?.product)} />
    </>
  );
}
