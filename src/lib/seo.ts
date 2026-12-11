import type { Metadata } from "next";
import type { Locale } from "@/i18n/locales";
import { htmlLangMap, ogLocaleMap } from "@/i18n/locales";
import { indexableRoutes } from "@/lib/indexable-routes";
import { siteConfig } from "@/lib/config";
import { deploymentRobots } from "@/lib/robots";

/** Normalize route suffix: "" for home, "/spc-flooring" for subpages */
export function normalizePath(path: string): string {
  if (!path || path === "/") return "";
  return path.startsWith("/") ? path : `/${path}`;
}

export function pageUrl(locale: Locale, path: string): string {
  const suffix = normalizePath(path);
  return `${siteConfig.url}/${locale}${suffix}`;
}

export function buildAlternates(locale: Locale, path: string, availableLocales: readonly Locale[]): Metadata["alternates"] {
  const suffix = normalizePath(path);
  return {
    canonical: `${siteConfig.url}/${locale}${suffix}`,
    ...(availableLocales.length > 1 && availableLocales.includes(locale) && {
      languages: Object.fromEntries([
        ...availableLocales.map((loc) => [htmlLangMap[loc], pageUrl(loc, suffix)]),
        ...(availableLocales.includes("en") ? [["x-default", pageUrl("en", suffix)]] : []),
      ]),
    }),
  };
}

export const PAGE_OG_IMAGES: Record<string, string> = {
  "": "/images/home/hero-banner.jpg",
  "/spc-flooring": "/images/products/spc/featured.jpg",
  "/wall-panels": "/images/products/wall-panels/hero.jpg",
  "/accessories": "/images/home/accessories.jpg",
  "/factory": "/images/home/factory/01-production.jpg",
  "/oem-service": "/images/home/factory/05-oem.jpg",
  "/about": "/images/home/factory/06-export.jpg",
  "/contact": "/images/home/spc-flooring.jpg",
  "/faq": "/images/home/factory/02-quality.jpg",
  "/certifications": "/images/home/factory/02-quality.jpg",
  "/blog": "/images/blog/choose-supplier/01.jpg",
  "/spc-flooring/specs": "/images/products/spc/featured.jpg",
};

const TITLE_OVERRIDES: Record<string, string> = {
  "": "ESHSIRE | Flooring and Wall Panels for Wholesale Buyers",
  "/spc-flooring": "SPC Flooring Manufacturer in China | Wholesale SPC Flooring Supplier",
  "/wall-panels": "Interior WPC and Bamboo-Wood Fiber Wall Panels | ESHSIRE",
  "/accessories": "SPC Flooring Accessories | ESHSIRE",
  "/spc-flooring/specs": "SPC Flooring Specs Guide | Thickness, Wear Layer, IXPE Padding",
};

const DESCRIPTION_OVERRIDES: Record<string, string> = {
  "":
    "Explore flooring and wall panels from ESHSIRE, a China-based manufacturer. Compare product categories and request samples or a private-label quote for your market.",
  "/spc-flooring":
    "SPC flooring manufacturer in China for importers, distributors and project buyers. Compare 4mm, 5mm and 6mm waterproof SPC flooring with OEM packaging, quality inspection and export support.",
  "/wall-panels":
    "Compare interior wall panels, decorative finishes and matching trims for wholesale orders. Review ceiling panels separately and request samples for your project.",
  "/accessories":
    "Order SPC flooring accessories including skirting boards, profiles, underlayment, and matching trims for commercial and residential projects.",
  "/spc-flooring/specs":
    "Review SPC flooring specifications including thickness, wear layer, 1220 x 184mm plank size and optional IXPE padding for wholesale and project buyers.",
};

function absoluteImageUrl(imagePath: string): string {
  return imagePath.startsWith("http") ? imagePath : `${siteConfig.url}${imagePath}`;
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  ogImage,
  contentLocale = locale,
  availableLocales = indexableRoutes.find((route) => route.path === normalizePath(path))?.locales ?? [],
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  ogImage?: string;
  contentLocale?: Locale;
  availableLocales?: readonly Locale[];
}): Metadata {
  const suffix = normalizePath(path);
  const url = pageUrl(locale, suffix);
  const image = absoluteImageUrl(ogImage ?? PAGE_OG_IMAGES[suffix] ?? PAGE_OG_IMAGES[""]);
  const pageTitle =
    locale === "en"
      ? TITLE_OVERRIDES[suffix] ?? title.replace(/Eshsire Group/g, siteConfig.name)
      : title.replace(/Eshsire Group/g, siteConfig.name);
  const pageDescription =
    locale === "en"
      ? DESCRIPTION_OVERRIDES[suffix] ?? description.replace(/Eshsire Group/g, siteConfig.name)
      : description.replace(/Eshsire Group/g, siteConfig.name);

  return {
    title: { absolute: pageTitle },
    description: pageDescription,
    robots: deploymentRobots(availableLocales.includes(locale)
      ? { index: true, follow: true }
      : { index: false, follow: true }),
    alternates: buildAlternates(locale, suffix, availableLocales),
    openGraph: {
      type: "website",
      locale: ogLocaleMap[contentLocale],
      url,
      siteName: siteConfig.name,
      title: pageTitle,
      description: pageDescription,
      images: [{ url: image, width: 1200, height: 630, alt: pageTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [image],
    },
  };
}
