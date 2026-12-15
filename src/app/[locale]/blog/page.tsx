import type { Metadata } from "next";
import { BlogListContent } from "@/components/pages/BlogListContent";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { buildPageMetadata } from "@/lib/seo";
import { getBlogPosts } from "@/content/blog";

export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const { locale } = params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  const meta = buildPageMetadata({
    locale,
    path: "/blog",
    title: dict.meta.seoTitles.blog,
    description: dict.meta.pageDesc.blog,
    ogImage: "/images/blog/choose-supplier/01.jpg",
  });
  return meta;
}

export default async function BlogListPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return null;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);

  return (
    <>
      <WebPageJsonLd
        locale={locale}
        path="/blog"
        name={dict.meta.seoTitles.blog}
        description={dict.meta.pageDesc.blog}
      />
      <BreadcrumbJsonLd locale={locale} path="/blog" />
      <BlogListContent posts={(await getBlogPosts(locale)).map((post) => ({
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
