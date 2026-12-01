import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogPostContent } from "@/components/pages/BlogPostContent";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/StructuredData";
import { cache } from "react";
import { getBlogPost } from "@/content/blog";
import { getDictionary } from "@/i18n/get-dictionary";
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

  if (metadata.alternates?.languages && !getPostForRequest(slug, "ru")) {
    const languages = { ...metadata.alternates.languages };
    delete languages.ru;
    return { ...metadata, alternates: { ...metadata.alternates, languages } };
  }

  return metadata;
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
      <BreadcrumbJsonLd locale={locale} path={`/blog/${slug}`} />
      <ArticleJsonLd locale={locale} post={post} />
      <BlogPostContent post={post} />
    </>
  );
}
