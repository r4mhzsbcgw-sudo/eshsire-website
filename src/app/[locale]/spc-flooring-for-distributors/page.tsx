import type { Metadata } from "next";
import { SeoLandingContent } from "@/components/pages/SeoLandingContent";
import { landingPages, russianSpcDistributorPage } from "@/content/landing-pages";
import { isLocale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";

const defaultPage = landingPages["spc-flooring-for-distributors"];

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  if (!isLocale(params.locale)) return {};
  const page = params.locale === "ru" ? russianSpcDistributorPage : defaultPage;
  return buildPageMetadata({ locale: params.locale, path: `/${page.slug}`, title: page.title, description: page.description, ogImage: page.image });
}

export default async function LandingPage(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  if (params.locale !== "ru") return <SeoLandingContent page={defaultPage} />;
  const path = "/spc-flooring-for-distributors";
  return <>
    <BreadcrumbJsonLd locale="ru" path={path} />
    <WebPageJsonLd locale="ru" path={path} name={russianSpcDistributorPage.title} description={russianSpcDistributorPage.description} />
    <SeoLandingContent page={russianSpcDistributorPage} />
  </>;
}
