import type { Metadata } from "next";
import { ProductDetails } from "@/components/pages/ProductDetails";
import { products } from "@/content/product-specifications";

import { russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { SpcFlooringContent } from "@/components/pages/SpcFlooringContent";
import {
  BreadcrumbJsonLd,
  CollectionPageJsonLd,
  ProductJsonLd,
} from "@/components/seo/StructuredData";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { spcFlooringImages } from "@/lib/images";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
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

export default async function SpcFlooringPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  const product = products.find(({ slug }) => slug === "spc-flooring")!;
  const dict = await getDictionary(locale);

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path="/spc-flooring" />
      {(locale === "en" || locale === "ru") ? (
        <CollectionPageJsonLd
          locale={locale}
          path="/spc-flooring"
          name={locale === "ru" ? russianPages["/spc-flooring"].title : "SPC Flooring Manufacturer in China"}
          description={locale === "ru" ? russianPages["/spc-flooring"].description : "ESHSIRE supplies SPC flooring for importers, distributors and project buyers."}
          items={[
            "4mm SPC Flooring",
            "5mm SPC Flooring",
            "6mm SPC Flooring",
            "SPC Flooring with IXPE Padding",
            "OEM SPC Flooring",
          ]}
        />
      ) : (
        <ProductJsonLd
          locale={locale}
          name={dict.spcFlooring.productTitle}
          description={dict.spcFlooring.productDesc}
          image={spcFlooringImages.featured}
          path="/spc-flooring"
          category="SPC flooring"
        />
      )}
      {locale === "en" || locale === "ru" ? <ProductDetails product={product} locale={locale} standalone /> : <SpcFlooringContent />}
    </>
  );
}
