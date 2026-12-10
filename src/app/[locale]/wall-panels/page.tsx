import type { Metadata } from "next";
import { ProductCategoryLinks } from "@/components/pages/ProductCategoryLinks";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { WallPanelsContent } from "@/components/pages/WallPanelsContent";
import { BreadcrumbJsonLd, CollectionPageJsonLd } from "@/components/seo/StructuredData";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  if (!isLocale(locale)) return {};
  if (locale === "ru") return russianMetadata("/wall-panels", russianPages["/wall-panels"]);
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/wall-panels",
    title: dict.meta.seoTitles.wallPanels,
    description: dict.meta.pageDesc.wallPanels,
  });
}

export default async function WallPanelsPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  if (locale === "ru") return <><RussianEditorial path="/wall-panels" page={russianPages["/wall-panels"]} /><ProductCategoryLinks locale="ru" group="panels" /></>;
  const dict = await getDictionary(locale);

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path="/wall-panels" />
      <CollectionPageJsonLd
        locale={locale}
        name={dict.wallPanels.title}
        description={dict.wallPanels.description}
        path="/wall-panels"
        items={dict.wallPanels.items.map((item) => item.name)}
      />
      <WallPanelsContent />
      {locale === "en" && <ProductCategoryLinks locale="en" group="panels" />}
    </>
  );
}
