import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogPostContent } from "@/components/pages/BlogPostContent";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/StructuredData";
import { cache } from "react";
import { getBlogPost, getBlogPosts } from "@/content/blog";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { buildBlogMetaDescription, buildBlogMetaTitle } from "@/lib/blog-seo";
import { buildPageMetadata, pageUrl, translatedArticles } from "@/lib/seo";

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
    description: buildBlogMetaDescription(post),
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

  const path = `/blog/${slug}`;
  // Scheduled English posts redirect in other languages. Only pair native editions.
  const editions = translatedArticles.filter((code) => getPostForRequest(slug, code)?.language === code);
  const canonical = pageUrl(editions.some(code => code === locale) ? locale : "en", path);
  const languages = editions.length > 1 && canonical === pageUrl(locale, path)
    ? Object.fromEntries([...editions.map(code => [code, pageUrl(code, path)]), ["x-default", pageUrl("en", path)]])
    : undefined;
  return { ...metadata, alternates: { canonical, languages } };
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
  // Resolve links against the visible inventory on the server, never future posts.
  const related = locale === "en" ? getBlogPosts(locale)
    .filter(other => other.slug !== slug && other.publishSlot === post.publishSlot)
    .map(other => ({
      title: other.title, slug: other.slug,
      score: other.slug.split("-").filter(word => word.length > 3 && slug.split("-").includes(word)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2) : [];

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path={`/blog/${slug}`} />
      <ArticleJsonLd locale={locale} post={post} />
      <BlogPostContent post={post} suggestions={related} />
    </>
  );
}
