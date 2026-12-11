import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogPostContent } from "@/components/pages/BlogPostContent";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/StructuredData";
import { cache } from "react";
import { blogArticleLocales, getBlogPost, hasNativeBlogPost, isPublishedBlogLocale } from "@/content/blog";
import { isLocale } from "@/i18n/locales";
import { buildBlogMetaDescription, buildBlogMetaTitle } from "@/lib/blog-seo";
import { buildPageMetadata } from "@/lib/seo";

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
  const contentLocale = hasNativeBlogPost(locale, slug) ? locale : "en";
  return buildPageMetadata({
    locale,
    contentLocale,
    availableLocales: locale === "ru" ? ["ru"] : blogArticleLocales.filter((sibling) =>
      sibling !== "ru" && isPublishedBlogLocale(sibling, slug) && getPostForRequest(slug, sibling)
    ),
    path: `/blog/${slug}`,
    title: locale === "ru" ? (post.metaTitle ?? post.title) : buildBlogMetaTitle(post),
    description: contentLocale === "en" ? buildBlogMetaDescription(post) : post.description,
    ogImage: post.ogImage,
  });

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
  const contentLocale = hasNativeBlogPost(locale, slug) ? locale : "en";

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path={`/blog/${slug}`} currentName={post.title} />
      <ArticleJsonLd locale={locale} contentLocale={contentLocale} post={post} />
      <BlogPostContent post={post} contentLocale={contentLocale} />
    </>
  );
}
