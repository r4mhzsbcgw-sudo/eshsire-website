import type { Metadata } from "next";
import { russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { SpcFlooringContent } from "@/components/pages/SpcFlooringContent";
import {
  BreadcrumbJsonLd,
  CollectionPageJsonLd,
  FaqJsonLd,
  WebPageJsonLd,
} from "@/components/seo/StructuredData";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const { locale } = params;
  if (!isLocale(locale)) return {};
  if (locale === "ru") return russianMetadata("/spc-flooring", russianPages["/spc-flooring"]);
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/spc-flooring",
    title: dict.meta.seoTitles.spcFlooring,
    description: dict.meta.pageDesc.spcFlooring,
  });
}

export default async function SpcFlooringPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path="/spc-flooring" />
      <FaqJsonLd locale={locale} path="/spc-flooring" />
      {locale === "en" ? (
        <CollectionPageJsonLd
          locale={locale}
          path="/spc-flooring"
          name="SPC Flooring Manufacturer in China"
          description="Eshsire supplies SPC flooring for importers, distributors and project buyers."
          items={[
            "4mm SPC Flooring",
            "5mm SPC Flooring",
            "6mm SPC Flooring",
            "SPC Flooring with IXPE Padding",
            "OEM SPC Flooring",
          ]}
        />
      ) : (
        <WebPageJsonLd
          locale={locale}
          name={dict.spcFlooring.productTitle}
          description={dict.spcFlooring.productDesc}
          path="/spc-flooring"
        />
      )}
      <SpcFlooringContent />
    </>
  );
}
