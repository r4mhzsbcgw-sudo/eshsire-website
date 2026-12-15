import type { Locale } from "@/i18n/locales";
import { getAllBlogSlugs as getBlogSlugs } from "./slugs";
import { chooseReliableSupplierPostEn } from "./choose-reliable-supplier.en";
import { sevenMistakesPostEn } from "./seven-mistakes.en";
import { spcSupplierManufacturerPostEn } from "./spc-supplier-manufacturer.en";
import { generatedPostsEn } from "./generated/registry";
import editions from "./buyer-editions.json";
import { sprint1ApprovedBlogPosts } from "./approved-sprint-1";
import { getPublishableQueuePosts } from "./queue";
import { russianSpcPosts } from "./russian-spc";
import { getRussianDailyPosts } from "./russian-daily";
import { applyBlogImageAssignment } from "./image-plan";
import { beijingToday } from "./publishing";
import type { BlogPost } from "./types";
import { publicBlogDay } from "./editorial-hold.mjs";
import { factoryEditorialSlugs, getFactoryEditorialPosts } from "./factory-editorial";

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
  if (publishDate > publicBlogDay(today)) return false;
  if (status === "draft") return false;
  if (!hasApprovedBody(post)) return false;
  if (status === "published") return true;
  return status === "scheduled" && post.approvedForPublish === true;
}

function edition(post: BlogPost, locale: Locale): BlogPost {
  const english = { ...post, language: "en" };
  const versions: Partial<Record<Locale, string[]>> = editions[post.slug as keyof typeof editions];
  const copy = versions?.[locale];
  if (!copy) return english;
  if (locale === "en") {
    const blocks = [...post.blocks];
    blocks.splice(1, 0, { type: "p", text: copy[0] });
    return { ...english, blocks };
  }
  const [title, intro, action, example, heading, conclusion] = copy;
  const extended = locale === "fr" || locale === "ar";
  return {
    ...post, title, metaTitle: title + " | ESHSIRE", description: intro,
    language: locale, author: "ESHSIRE", readMinutes: 1, productCategory: "SPC",
    imageAlt: title,
    blocks: [
      { type: "p", text: intro },
      { type: "h2", text: extended ? action : locale === "zh" ? "采购核对与示例" : "Comprobación y ejemplo de compra" },
      { type: "p", text: extended ? example : action },
      ...(extended ? [{ type: "h2" as const, text: heading }] : []),
      { type: "p", text: extended ? conclusion : example },
    ],
  };
}

function buildPostsForLocale(locale: Locale, today: string): BlogPost[] {
  const queuePosts = locale === "en" ? getPublishableQueuePosts(today) : [];
  // Apply the publication rules to the source before selecting a concise native edition.
  const originals = [...generatedPostsEn, ...manualNative.en]
    .filter(post => isBlogPostVisible(post, today))
    .map(post => edition(post, locale))
    .filter(post => (locale !== "fr" && locale !== "ar") || post.language === locale);
  return sortByDateDesc([...getFactoryEditorialPosts(locale, today), ...originals, ...queuePosts.filter(post => isBlogPostVisible(post, today))]);
}

const postsByLocale = new Map<Locale, { date: string; posts: BlogPost[] }>();

export async function getBlogPosts(locale: Locale, today = beijingToday()): Promise<BlogPost[]> {
  if (locale === "ru") {
    return sortByDateDesc([
      ...getFactoryEditorialPosts(locale, today),
      ...russianSpcPosts.filter((post) => isBlogPostVisible(post, today)),
      ...await getRussianDailyPosts(),
    ]);
  }
  const cached = postsByLocale.get(locale);
  if (cached?.date === today) return cached.posts;
  const posts = buildPostsForLocale(locale, today);
  postsByLocale.set(locale, { date: today, posts });
  return posts;
}

export async function getBlogPost(slug: string, locale: Locale): Promise<BlogPost | undefined> {
  return (await getBlogPosts(locale)).find((p) => p.slug === slug);
}

export function getAllBlogSlugs(): string[] {
  return [...new Set([...getBlogSlugs(), ...factoryEditorialSlugs, ...russianSpcPosts.map((post) => post.slug)])];
}

export { blogSlugs } from "./slugs";
