import { withCurrentBrand } from "@/lib/public-brand";
import type { Locale } from "@/i18n/locales";
import { getAllBlogSlugs as getBlogSlugs } from "./slugs";
import { chooseReliableSupplierPostEn } from "./choose-reliable-supplier.en";
import { sevenMistakesPostEn } from "./seven-mistakes.en";
import { spcSupplierManufacturerPostEn } from "./spc-supplier-manufacturer.en";
import { generatedPostsEn, generatedPostsEs, generatedPostsZh } from "./generated/registry";
import { chooseReliableSupplierPostEs } from "./choose-reliable-supplier.es";
import { chooseReliableSupplierPostZh } from "./choose-reliable-supplier.zh";
import { sevenMistakesPostEs } from "./seven-mistakes.es";
import { sevenMistakesPostZh } from "./seven-mistakes.zh";
import { spcSupplierManufacturerPostEs } from "./spc-supplier-manufacturer.es";
import { spcSupplierManufacturerPostZh } from "./spc-supplier-manufacturer.zh";
import { sprint1ApprovedBlogPosts } from "./approved-sprint-1";
import { getPublishableQueuePosts } from "./queue";
import { russianSpcPosts } from "./russian-spc";
import { getRussianDailyPosts } from "./russian-daily";
import { applyBlogImageAssignment } from "./image-plan";
import { beijingToday } from "./publishing";
import type { BlogPost } from "./types";

const manualNative = {
  en: [
    ...sprint1ApprovedBlogPosts.map((post) => {
      if (post.slug === "spc-flooring-thickness-guide-for-distributors") {
        return applyBlogImageAssignment(post, 1);
      }
      if (post.slug === "4mm-vs-5mm-vs-6mm-spc-flooring") {
        return applyBlogImageAssignment(post, 2);
      }
      return post;
    }),
    spcSupplierManufacturerPostEn,
    chooseReliableSupplierPostEn,
    sevenMistakesPostEn,
  ],
} as const;

function sortByDateDesc(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

function blockTextLength(block: BlogPost["blocks"][number]): number {
  if ("text" in block && block.text) return block.text.trim().length;
  if ("items" in block) return block.items.join(" ").trim().length;
  if ("segments" in block) {
    return block.segments
      .map((segment) => (typeof segment === "string" ? segment : segment.link))
      .join(" ")
      .trim().length;
  }
  return 0;
}

function hasApprovedBody(post: BlogPost): boolean {
  if (post.isPlaceholder) return false;
  if (!post.blocks.length) return false;
  const bodyTextLength = post.blocks.reduce((total, block) => total + blockTextLength(block), 0);
  return bodyTextLength >= 500 && !post.description.toLowerCase().includes("scheduled placeholder");
}

export function isBlogPostVisible(post: BlogPost, today = beijingToday()): boolean {
  const status = post.status ?? "published";
  const publishDate = post.publishDate ?? post.date;
  if (publishDate > today) return false;
  if (status === "draft") return false;
  if (!hasApprovedBody(post)) return false;
  if (status === "published") return true;
  return status === "scheduled" && post.approvedForPublish === true;
}

const nativeTranslations: Partial<Record<Locale, BlogPost[]>> = {
  es: [...generatedPostsEs, chooseReliableSupplierPostEs, sevenMistakesPostEs, spcSupplierManufacturerPostEs],
  zh: [...generatedPostsZh, chooseReliableSupplierPostZh, sevenMistakesPostZh, spcSupplierManufacturerPostZh],
};

export function hasNativeBlogPost(locale: Locale, slug: string): boolean {
  return locale === "en" || locale === "ru" ||
    Boolean(nativeTranslations[locale]?.some((post) => post.slug === slug));
}

export const blogArticleLocales = ["en", "ru", "es", "zh"] as const;

export function isPublishedBlogLocale(locale: Locale, slug: string): boolean {
  // Legacy Chinese and Spanish blog listings include the English specifications guides.
  return hasNativeBlogPost(locale, slug) ||
    Boolean(nativeTranslations[locale] && sprint1ApprovedBlogPosts.some(post => post.slug === slug));
}

function buildPostsForLocale(locale: Locale, today: string): BlogPost[] {
  const queuePosts = locale === "en" ? getPublishableQueuePosts(today) : [];
  return sortByDateDesc(
    [...generatedPostsEn, ...manualNative.en, ...queuePosts]
      .map((post) => nativeTranslations[locale]?.find((translation) => translation.slug === post.slug) ?? post)
      .filter((post) => isBlogPostVisible(post, today))
  );
}

const postsByLocale = new Map<Locale, { date: string; posts: BlogPost[] }>();

export function getBlogPosts(locale: Locale, today = beijingToday()): BlogPost[] {
  if (locale === "ru") {
    return sortByDateDesc([
      ...russianSpcPosts.filter((post) => isBlogPostVisible(post, today)),
      ...getRussianDailyPosts(),
    ]);
  }
  const cached = postsByLocale.get(locale);
  if (cached?.date === today) return cached.posts;
  const posts = buildPostsForLocale(locale, today).map(withCurrentBrand);
  postsByLocale.set(locale, { date: today, posts });
  return posts;
}

export function getBlogPost(slug: string, locale: Locale): BlogPost | undefined {
  return getBlogPosts(locale).find((p) => p.slug === slug);
}

export function getAllBlogSlugs(): string[] {
  return [...getBlogSlugs(), ...russianSpcPosts.map((post) => post.slug)];
}

export { blogSlugs } from "./slugs";
