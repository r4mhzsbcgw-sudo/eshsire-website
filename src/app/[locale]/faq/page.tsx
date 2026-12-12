import { ManufacturerResources } from "@/components/brand/ManufacturerResources";
import type { Metadata } from "next";
import { russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { FaqContent } from "@/components/pages/FaqContent";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  if (!isLocale(locale)) return {};
  if (locale === "ru") return russianMetadata("/faq", russianPages["/faq"]);
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/faq",
    title: dict.meta.seoTitles.faq,
    description: dict.meta.pageDesc.faq,
  });
}

export default async function FaqPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);

  return (
    <>
      <WebPageJsonLd
        locale={locale}
        path="/faq"
        name={dict.meta.seoTitles.faq}
        description={dict.meta.pageDesc.faq}
      />
      <BreadcrumbJsonLd locale={locale} path="/faq" />
      {locale === "en" || locale === "ru" ? <ManufacturerResources locale={locale} path="/faq" /> : <FaqContent />}
    </>
  );
}
