import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogPostContent } from "@/components/pages/BlogPostContent";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/StructuredData";
import { cache } from "react";
import { getBlogPost } from "@/content/blog";
import { getDictionary } from "@/i18n/get-dictionary";
import { blogSitemapLocales, isLocale } from "@/i18n/locales";
import { buildBlogMetaDescription, buildBlogMetaTitle } from "@/lib/blog-seo";
import { buildPageMetadata, pageUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const getPostForRequest = cache(getBlogPost);

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const { locale, slug } = params;
  if (!isLocale(locale)) return {};
  const post = getPostForRequest(slug, locale);
  if (!post) return {};
  const metadata = buildPageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: locale === "ru" ? (post.metaTitle ?? post.title) : buildBlogMetaTitle(post),
    description: locale === "en" ? buildBlogMetaDescription(post) : post.description,
    ogImage: post.ogImage,
  });

  if (locale === "ru") {
    return {
      ...metadata,
      openGraph: metadata.openGraph && post.publisher
        ? { ...metadata.openGraph, siteName: post.publisher }
        : metadata.openGraph,
      alternates: { canonical: metadata.alternates?.canonical },
    };
  }

  const siblings = blogSitemapLocales.filter((loc) => loc !== "ru" && getPostForRequest(slug, loc));
  const path = `/blog/${slug}`;
  return {
    ...metadata,
    alternates: {
      canonical: pageUrl(locale, path),
      ...(siblings.includes(locale) && siblings.length > 1 && {
        languages: Object.fromEntries([
          ...siblings.map((loc) => [loc, pageUrl(loc, path)]),
          ...(siblings.includes("en") ? [["x-default", pageUrl("en", path)]] : []),
        ]),
      }),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const { locale: localeParam, slug } = params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const post = getPostForRequest(slug, locale);
  if (!post) {
    if (locale === "ru" && getPostForRequest(slug, "en")) {
      permanentRedirect(`/en/blog/${slug}`);
    }
    notFound();
  }
  await getDictionary(locale);

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path={`/blog/${slug}`} currentName={post.title} />
      <ArticleJsonLd locale={locale} post={post} />
      <BlogPostContent post={post} />
    </>
  );
}
