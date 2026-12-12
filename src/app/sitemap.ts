import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/content/blog";
import { beijingToday } from "@/content/blog/publishing";
import { indexableLocales, type Locale } from "@/i18n/locales";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const blogLocales = new Set<Locale>(["zh", "en", "es", "ru"]);
const routes = [
  "",
  "/spc-flooring",
  "/spc-flooring/specs",
  "/wall-panels",
  "/accessories",
  "/factory",
  "/oem-service",
  "/about",
  "/contact",
  "/faq",
  "/certifications",
  "/spc-flooring-oem-manufacturer",
  "/spc-flooring-for-distributors",
  "/spc-flooring-container-loading",
  "/wall-panel-supplier-china",
  "/mixed-container-spc-flooring-wall-panels",
  "/applications/private-label-spc-flooring-supply",
  "/applications/hospitality-commercial-flooring",
  "/applications/education-high-traffic-flooring",
  "/applications/residential-renovation-supply",
  "/applications/office-retail-flooring-supply",
  "/applications/easy-maintenance-public-spaces",
  "/applications/interior-wall-panel-solutions",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const today = beijingToday();
  return indexableLocales.flatMap((locale) => {
    const urls: MetadataRoute.Sitemap = routes.map((path) => ({ url: pageUrl(locale, path) }));
    if (locale === "ru") urls.push({ url: pageUrl("ru", "/lvt-flooring") });
    if (!blogLocales.has(locale)) return urls;
    urls.push({ url: pageUrl(locale, "/blog") });
    for (const post of getBlogPosts(locale, today)) {
      urls.push({
        url: pageUrl(locale, `/blog/${post.slug}`),
        lastModified: post.publishedAt ?? post.publishDate ?? post.date,
      });
    }
    return urls;
  });
}
