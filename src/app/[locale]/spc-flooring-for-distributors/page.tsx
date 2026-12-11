import type { Metadata } from "next";
import { SeoLandingContent } from "@/components/pages/SeoLandingContent";
import { landingPages, russianSpcDistributorPage } from "@/content/landing-pages";
import { isLocale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";

const defaultPage = landingPages["spc-flooring-for-distributors"];

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const page = params.locale === "ru" ? russianSpcDistributorPage : defaultPage;
  return buildPageMetadata({ locale: params.locale, path: `/${page.slug}`, title: page.title, description: page.description, ogImage: page.image });
}

export default function LandingPage({ params }: { params: { locale: string } }) {
  if (params.locale !== "ru") return <SeoLandingContent page={defaultPage} />;
  const path = "/spc-flooring-for-distributors";
  return <>
    <BreadcrumbJsonLd locale="ru" path={path} />
    <WebPageJsonLd locale="ru" path={path} name={russianSpcDistributorPage.title} description={russianSpcDistributorPage.description} />
    <SeoLandingContent page={russianSpcDistributorPage} />
  </>;
}
