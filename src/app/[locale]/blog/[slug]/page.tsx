import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogPostContent } from "@/components/pages/BlogPostContent";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/StructuredData";
import { cache } from "react";
import { getBlogPost, getBlogPosts } from "@/content/blog";
import { blogBuyerProducts, blogReadingFamily } from "@/content/blog/buyer-products";
import { factoryEditorialSlugs, hasPlannedFactoryEdition } from "@/content/blog/factory-editorial";
import { isPublishedEnglishQueueSlug } from "@/content/blog/queue-redirects";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { buildBlogMetaDescription, buildBlogMetaTitle } from "@/lib/blog-seo";
import { buildPageMetadata, pageUrl, translatedArticles } from "@/lib/seo";

export const dynamic = "force-dynamic";

const getPostForRequest = cache(getBlogPost);

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string; slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const { locale, slug } = params;
  if (!isLocale(locale)) return {};
  const post = await getPostForRequest(slug, locale);
  if (!post) return {};
  const metadata = buildPageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: locale === "ru" ? (post.metaTitle ?? post.title) : buildBlogMetaTitle(post),
    description: buildBlogMetaDescription(post),
    ogImage: post.ogImage,
  });

  if (metadata.openGraph) metadata.openGraph = { ...metadata.openGraph, type: "article", publishedTime: post.publishedAt ?? post.date };
  const editorial = post.factoryEditorialDate || (factoryEditorialSlugs.has(slug) && (await getPostForRequest(slug, "en"))?.factoryEditorialDate);
  if (locale === "ru" && !editorial) {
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
  const editionChecks = await Promise.all((editorial ? [...translatedArticles, "ru" as const] : translatedArticles).map(async code => ({ code, native: (await getPostForRequest(slug, code))?.language === code })));
  const editions = editionChecks.filter(edition => edition.native).map(edition => edition.code);
  const canonical = pageUrl(editions.some(code => code === locale) ? locale : "en", path);
  const languages = editions.length > 1 && canonical === pageUrl(locale, path)
    ? Object.fromEntries([...editions.map(code => [code, pageUrl(code, path)]), ["x-default", pageUrl("en", path)]])
    : undefined;
  return { ...metadata, alternates: { canonical, languages } };
}

export default async function BlogPostPage(
  props: {
    params: Promise<{ locale: string; slug: string }>;
  }
) {
  const params = await props.params;
  const { locale: localeParam, slug } = params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const post = await getPostForRequest(slug, locale);
  if (!post) {
    const englishFallback = ["ru", "fr", "ar"].includes(locale) ||
      (locale === "zh" && hasPlannedFactoryEdition(slug, locale) && isPublishedEnglishQueueSlug(slug));
    if (englishFallback && await getPostForRequest(slug, "en")) {
      permanentRedirect(`/en/blog/${slug}`);
    }
    notFound();
  }
  await getDictionary(locale);
  // Resolve links against the visible inventory on the server, never future posts.
  const products = blogBuyerProducts(post);
  const families = products.map(blogReadingFamily);
  const topicWords = new Set(slug.split("-").filter(word => word.length > 3 && !["flooring","panels","guide","buyers","orders","china"].includes(word)));
  const related = (await getBlogPosts(locale))
    .filter(other => other.slug !== slug)
    .map(other => {
      const choices = blogBuyerProducts(other);
      const exact = choices.some(product => products.includes(product));
      const family = choices.some(product => families.includes(blogReadingFamily(product)));
      const sameTrack = Boolean(post.publishSlot && post.publishSlot === other.publishSlot);
      const overlap = other.slug.split("-").filter(word => topicWords.has(word)).length;
      return { title: other.title, slug: other.slug, score: (exact ? 12 : family ? 6 : sameTrack ? 2 : 0) + overlap };
    })
    .filter(other => other.score > 0)
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
    .slice(0, 2);

  return (
    <>
      <BreadcrumbJsonLd locale={locale} path={`/blog/${slug}`} pageName={post.title} />
      <ArticleJsonLd locale={locale} post={post} />
      <BlogPostContent post={post} suggestions={related} />
    </>
  );
}
