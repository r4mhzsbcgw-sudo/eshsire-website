import type { Metadata } from "next";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { SeoLandingContent } from "@/components/pages/SeoLandingContent";
import { landingPages } from "@/content/landing-pages";
import { isIndexableLocale, isLocale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";
import { ApplicationDetailContent } from "@/components/pages/ApplicationDetailContent";
import { getProjectApplication, localizeProjectApplication } from "@/config/projectApplications";
import { WebPageJsonLd } from "@/components/seo/StructuredData";
import { restoredCopy } from "@/content/restored-home-copy";
import { getDictionarySync } from "@/i18n/get-dictionary";
import Link from "next/link";

const page = landingPages["mixed-container-spc-flooring-wall-panels"];
const application = getProjectApplication("mixed-container-spc-wall-panels")!;
const localApplication = (locale: string) => ["ar","fr","zh","es"].includes(locale);

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  if (!isLocale(params.locale)) return {};
  if (params.locale === "ru") return russianMetadata("/mixed-container-spc-flooring-wall-panels", russianPages["/mixed-container-spc-flooring-wall-panels"]);
  if (localApplication(params.locale)) {
    const content=localizeProjectApplication(application,params.locale);
    return buildPageMetadata({locale:params.locale,path:`/${page.slug}`,title:content.metaTitle,description:content.metaDescription,ogImage:page.image});
  }
  if (isIndexableLocale(params.locale)) return buildPageMetadata({ locale: params.locale, path: `/${page.slug}`, title: page.title, description: page.description, ogImage: page.image });
  const title=restoredCopy(params.locale)?.[2][5] ?? "";
  const metadata=buildPageMetadata({locale:params.locale,path:`/${page.slug}`,title,description:title,ogImage:page.image});
  return {...metadata,alternates:{canonical:metadata.alternates?.canonical}};
}

export default async function LandingPage(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  if (params.locale === "ru") return <RussianEditorial path="/mixed-container-spc-flooring-wall-panels" page={russianPages["/mixed-container-spc-flooring-wall-panels"]} />;
  if (isLocale(params.locale) && localApplication(params.locale)) {
    const content=localizeProjectApplication(application,params.locale);
    return <><WebPageJsonLd locale={params.locale} path={`/${page.slug}`} name={content.title} description={content.metaDescription}/><ApplicationDetailContent application={application}/></>;
  }
  if (isLocale(params.locale) && !isIndexableLocale(params.locale)) {
    const dict=getDictionarySync(params.locale);
    return <article className="section-padding pt-36"><div className="mx-auto max-w-5xl"><h1 className="section-heading">{restoredCopy(params.locale)?.[2][5]}</h1>
      <nav className="mt-8 flex flex-wrap gap-5"><Link className="text-accent underline" href={`/en/${page.slug}`} hrefLang="en" lang="en">English</Link>
      <Link className="text-accent underline" href={`/${params.locale}/contact#quote-form`}>{dict.common.requestQuote}</Link></nav></div></article>;
  }
  return <SeoLandingContent page={page} />;
}
