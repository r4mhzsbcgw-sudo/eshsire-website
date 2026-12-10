import type { Metadata } from "next";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";
import { SeoLandingContent } from "@/components/pages/SeoLandingContent";
import { landingPages } from "@/content/landing-pages";
import { isLocale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";

const page = landingPages["mixed-container-spc-flooring-wall-panels"];

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  if (params.locale === "ru") return russianMetadata("/mixed-container-spc-flooring-wall-panels", russianPages["/mixed-container-spc-flooring-wall-panels"]);
  return buildPageMetadata({ locale: params.locale, path: `/${page.slug}`, title: page.title, description: page.description, ogImage: page.image });
}

export default function LandingPage({ params }: { params: { locale: string } }) {
  if (params.locale === "ru") return <RussianEditorial path="/mixed-container-spc-flooring-wall-panels" page={russianPages["/mixed-container-spc-flooring-wall-panels"]} />;
  return <SeoLandingContent page={page} />;
}
