import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplicationDetailContent } from "@/components/pages/ApplicationDetailContent";
import {
  ApplicationBreadcrumbJsonLd,
  ApplicationFaqJsonLd,
  WebPageJsonLd,
} from "@/components/seo/StructuredData";
import {
  APPLICATION_SLUGS,
  getProjectApplication,
  localizeProjectApplication,
} from "@/config/projectApplications";
import { getDictionary } from "@/i18n/get-dictionary";
import { isIndexableLocale, isLocale, locales, type Locale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import Link from "next/link";
import { restoredCopy } from "@/content/restored-home-copy";

function pendingTitle(locale: Locale, slug: string) {
  const index = APPLICATION_SLUGS.findIndex(item => item === slug);
  return restoredCopy(locale)?.[2][index];
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    APPLICATION_SLUGS.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string; slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const { locale, slug } = params;
  if (!isLocale(locale)) return {};
  const application = getProjectApplication(slug);
  if (!application) return {};
  const path = `/applications/${application.slug}`;
  if (locale === "ru" && russianPages[path]) return russianMetadata(path, russianPages[path]);
  const localized = localizeProjectApplication(application, locale);
  const metadata=buildPageMetadata({
    locale,
    path: `/applications/${application.slug}`,
    title: isIndexableLocale(locale) ? localized.metaTitle : pendingTitle(locale,slug) ?? localized.metaTitle,
    description: isIndexableLocale(locale) ? localized.metaDescription : pendingTitle(locale,slug) ?? "",
    ogImage: application.heroImage,
  });
  return isIndexableLocale(locale) ? metadata : { ...metadata, alternates:{canonical:metadata.alternates?.canonical} };
}

export default async function ApplicationPage(
  props: {
    params: Promise<{ locale: string; slug: string }>;
  }
) {
  const params = await props.params;
  const { locale: localeParam, slug } = params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const application = getProjectApplication(slug);
  if (!application) notFound();
  const path = `/applications/${application.slug}`;
  if (locale === "ru" && russianPages[path]) return <RussianEditorial path={path} page={russianPages[path]} />;
  const localized = localizeProjectApplication(application, locale);
  if (!isIndexableLocale(locale)) {
    const dict=await getDictionary(locale);
    return <article className="section-padding pt-36"><div className="mx-auto max-w-5xl"><h1 className="section-heading">{pendingTitle(locale,slug)}</h1>
      <nav className="mt-8 flex flex-wrap gap-5"><Link className="text-accent underline" href={`/en${path}`} hrefLang="en" lang="en">English</Link>
      <Link className="text-accent underline" href={`/${locale}/contact#quote-form`}>{dict.common.requestQuote}</Link></nav></div></article>;
  }

  return (
    <>
      <WebPageJsonLd
        locale={locale}
        path={`/applications/${application.slug}`}
        name={localized.title}
        description={localized.metaDescription}
      />
      <ApplicationBreadcrumbJsonLd locale={locale} application={application} />
      <ApplicationFaqJsonLd locale={locale} application={application} />
      <ApplicationDetailContent application={application} />
    </>
  );
}
