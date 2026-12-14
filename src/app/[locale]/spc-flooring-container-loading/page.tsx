import type { Metadata } from "next";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { SeoLandingContent } from "@/components/pages/SeoLandingContent";
import { landingPages } from "@/content/landing-pages";
import { isLocale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";

const page = landingPages["spc-flooring-container-loading"];

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  if (!isLocale(params.locale)) return {};
  if (params.locale === "ru") return russianMetadata("/spc-flooring-container-loading", russianPages["/spc-flooring-container-loading"]);
  return buildPageMetadata({ locale: params.locale, path: `/${page.slug}`, title: page.title, description: page.description, ogImage: page.image });
}

export default async function LandingPage(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;
  if (params.locale === "ru") return <RussianEditorial path="/spc-flooring-container-loading" page={russianPages["/spc-flooring-container-loading"]} />;
  return <SeoLandingContent page={page} />;
}
