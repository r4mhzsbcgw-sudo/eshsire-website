import type { MetadataRoute } from "next";
import { blogArticleLocales, getBlogPosts, isPublishedBlogLocale } from "@/content/blog";
import { beijingToday } from "@/content/blog/publishing";
import { indexableRoutes } from "@/lib/indexable-routes";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const today = beijingToday();
  return [
    ...indexableRoutes.flatMap(({ path, locales }) =>
      locales.map((locale) => ({ url: pageUrl(locale, path) }))
    ),
    ...blogArticleLocales.flatMap((locale) =>
      getBlogPosts(locale, today).filter((post) => isPublishedBlogLocale(locale, post.slug)).map((post) => ({
        url: pageUrl(locale, `/blog/${post.slug}`),
        lastModified: post.publishedAt ?? post.publishDate ?? post.date,
      }))
    ),
  ];
}
