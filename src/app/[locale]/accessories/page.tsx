import type { Metadata } from "next";
import { russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { AccessoriesContent } from "@/components/pages/AccessoriesContent";
import { BreadcrumbJsonLd, FaqJsonLd, CollectionPageJsonLd } from "@/components/seo/StructuredData";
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
  if (locale === "ru") return russianMetadata("/accessories", russianPages["/accessories"]);
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/accessories",
    title: dict.meta.seoTitles.accessories,
    description: dict.meta.pageDesc.accessories,
  });
}

export default async function AccessoriesPage(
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
      <BreadcrumbJsonLd locale={locale} path="/accessories" />
      <FaqJsonLd locale={locale} path="/accessories" />
      <CollectionPageJsonLd
        locale={locale}
        name={dict.accessories.title}
        description={dict.accessories.description}
        path="/accessories"
        items={dict.accessories.items.map(({ title }) => title)}
      />
      <AccessoriesContent />
    </>
  );
}
