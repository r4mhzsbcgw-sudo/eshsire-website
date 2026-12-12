import { ManufacturerResources } from "@/components/brand/ManufacturerResources";
import type { Metadata } from "next";
import { russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { OemContent } from "@/components/pages/OemContent";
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
  if (locale === "ru") return russianMetadata("/oem-service", russianPages["/oem-service"]);
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/oem-service",
    title: dict.meta.seoTitles.oemService,
    description: dict.meta.pageDesc.oemService,
  });
}

export default async function OemPage({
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
        path="/oem-service"
        name={dict.meta.seoTitles.oemService}
        description={dict.meta.pageDesc.oemService}
      />
      <BreadcrumbJsonLd locale={locale} path="/oem-service" />
      {locale === "en" || locale === "ru" ? <ManufacturerResources locale={locale} path="/oem-service" /> : <OemContent />}
    </>
  );
}
