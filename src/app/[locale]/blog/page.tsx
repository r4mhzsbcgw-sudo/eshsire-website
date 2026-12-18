import type { Metadata } from "next";
import { BlogListContent } from "@/components/pages/BlogListContent";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo";
import { getBlogPosts } from "@/content/blog";
import { notFound } from "next/navigation";
import { BLOG_PAGE_SIZE, blogArchivePath, blogPageNumber } from "@/content/blog/pagination";
import { localizedSearchCopy } from "@/lib/search-copy";

type ArchiveProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: ArchiveProps
): Promise<Metadata> {
  const params = await props.params;
  const { locale } = params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  const page = blogPageNumber((await props.searchParams).page);
  if (!page || page > Math.max(1, Math.ceil((await getBlogPosts(locale)).length / BLOG_PAGE_SIZE))) notFound();
  const meta = buildPageMetadata({
    locale,
    path: "/blog",
    title: dict.meta.seoTitles.blog,
    description: dict.meta.pageDesc.blog,
    ogImage: "/images/blog/choose-supplier/01.jpg",
  });
  if (page > 1) {
    const url = "https://www.eshsire.com" + blogArchivePath(locale, page);
    // Archive page numbers do not correspond across locales with different inventories.
    meta.alternates = { canonical: url };
    meta.title = { absolute: `${localizedSearchCopy(locale, "/blog")?.[0] ?? dict.meta.seoTitles.blog} | ${page}` };
    meta.description = `${meta.description ?? dict.meta.pageDesc.blog} (${page})`;
    meta.openGraph = { ...meta.openGraph, url };
  }
  return meta;
}

export default async function BlogListPage(
  props: ArchiveProps
) {
  const params = await props.params;
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const posts = await getBlogPosts(locale);
  const page = blogPageNumber((await props.searchParams).page);
  const pageCount = Math.max(1, Math.ceil(posts.length / BLOG_PAGE_SIZE));
  if (!page || page > pageCount) notFound();

  return (
    <>
      <WebPageJsonLd
        locale={locale}
        path={page > 1 ? `/blog?page=${page}` : "/blog"}
        name={dict.meta.seoTitles.blog}
        description={dict.meta.pageDesc.blog}
      />
      <BreadcrumbJsonLd locale={locale} path="/blog" />
      <BlogListContent page={page} pageCount={pageCount} posts={posts.slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE).map((post) => ({
        slug: post.slug,
        title: post.title,
        description: post.description,
        heroImage: post.heroImage,
        imageAlt: post.imageAlt,
        factoryEditorialDate: post.factoryEditorialDate,
        date: post.date,
        productCategory: post.productCategory,
        publishSlot: post.publishSlot,
      }))} />
    </>
  );
}
