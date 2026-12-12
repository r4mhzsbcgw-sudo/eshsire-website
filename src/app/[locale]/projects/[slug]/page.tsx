import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ManufacturerProjectDetail } from "@/components/brand/ManufacturerProjectDetail";
import { REAL_PROJECTS, getRealProject } from "@/content/real-projects";
import { LEGACY_PROJECT_SLUG_REDIRECTS, resolveCaseSlug } from "@/content/projects/slugs";
import { isLocale, locales } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  const realProjectParams = ["en", "ru"].flatMap((locale) =>
    REAL_PROJECTS.map((project) => ({ locale, slug: project.slug }))
  );
  const legacySlugs = Object.keys(LEGACY_PROJECT_SLUG_REDIRECTS).filter(
    (slug) => !getRealProject(slug)
  );
  const legacyParams = locales.flatMap((locale) =>
    legacySlugs.map((slug) => ({ locale, slug }))
  );
  return [...realProjectParams, ...legacyParams];
}

export function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Metadata {
  const { locale, slug } = params;
  if (!isLocale(locale) || (locale !== "en" && locale !== "ru")) return {};
  const project = getRealProject(slug);
  if (!project) return {};
  const language = locale === "ru" ? "ru" : "en";
  return buildPageMetadata({
    locale,
    path: `/projects/${slug}`,
    title: `${project.title[language]} | ESHSIRE Project Reference`,
    description: project.summary[language],
    ogImage: project.banner,
  });
}

export default function ProjectReferencePage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const { locale, slug } = params;
  if (!isLocale(locale)) notFound();

  const project = getRealProject(slug);
  if (project && (locale === "en" || locale === "ru")) {
    return <ManufacturerProjectDetail locale={locale} project={project} />;
  }

  const legacyTarget = resolveCaseSlug(slug);
  if (legacyTarget) permanentRedirect(`/${locale}/cases/${legacyTarget}`);
  notFound();
}
