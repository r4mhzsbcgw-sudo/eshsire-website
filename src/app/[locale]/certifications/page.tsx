import type { Metadata } from "next";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { CertificationsContent } from "@/components/pages/CertificationsContent";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const { locale } = params;
  if (!isLocale(locale)) return {};
  if (locale === "ru") return russianMetadata("/certifications", russianPages["/certifications"]);
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "/certifications",
    title: dict.meta.seoTitles.certifications,
    description: dict.meta.pageDesc.certifications,
  });
}

export default async function CertificationsPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  if (locale === "ru") return <RussianEditorial path="/certifications" page={russianPages["/certifications"]} />;
  const dict = await getDictionary(locale);

  return (
    <>
      <WebPageJsonLd
        locale={locale}
        path="/certifications"
        name={dict.meta.seoTitles.certifications}
        description={dict.meta.pageDesc.certifications}
      />
      <BreadcrumbJsonLd locale={locale} path="/certifications" />
      <CertificationsContent />
    </>
  );
}
