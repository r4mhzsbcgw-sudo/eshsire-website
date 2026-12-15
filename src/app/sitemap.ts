import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/content/blog";
import { beijingToday } from "@/content/blog/publishing";
import { indexableLocales, type Locale } from "@/i18n/locales";
import { blogLocales, pageUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const publishedBlogs = new Set<Locale>(blogLocales);
const routes = [
  "",
  "/spc-flooring",
  "/lvt-flooring",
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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const today = beijingToday();
  const entries = await Promise.all(indexableLocales.map(async (locale) => {
    const urls: MetadataRoute.Sitemap = routes.map((path) => ({ url: pageUrl(locale, path) }));
    if (!publishedBlogs.has(locale)) return urls;
    urls.push({ url: pageUrl(locale, "/blog") });
    for (const post of await getBlogPosts(locale, today)) {
      urls.push({
        url: pageUrl(locale, `/blog/${post.slug}`),
        lastModified: post.factoryEditorialDate ?? post.publishedAt ?? post.publishDate ?? post.date,
      });
    }
    return urls;
  }));
  return entries.flat();
}
