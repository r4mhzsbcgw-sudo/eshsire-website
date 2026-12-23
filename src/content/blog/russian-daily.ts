import { publicBlogTime } from "./editorial-hold.mjs";
import draftPack from "../../../content/blog/russian-daily.json";
import launch from "../../../content/blog/russian-daily-launch.json";
import { russianDailyClock } from "./russian-daily-preview";
import { RUSSIAN_REVIEW_LAUNCH_DATE, russianReleasePlan, validDay } from "./russian-daily-schedule.mjs";
import type { BlogBlock, BlogPost } from "./types";

type DailyDraft = {
  slot: number;
  review: "awaiting-approval" | "approved";
  track: "spc" | "wall";
  slug: string;
  title: string;
  description: string;
  heroImage: string;
  heroCaption?: string;
  imageAlt: string;
  targetKeyword?: string;
  inquiryProducts?: BlogPost["inquiryProducts"];
  readMinutes: number;
  blocks: BlogBlock[];
};

const drafts = draftPack as DailyDraft[];
const productionLaunch: unknown = launch.approvedLaunchDate;
const draftsBySlug = new Map(drafts.map((post) => [post.slug, post]));

export function isRussianDailySlug(slug: string): boolean {
  return draftsBySlug.has(slug);
}

export function russianDailySlugs(): string[] {
  return Array.from(draftsBySlug.keys());
}

export async function getRussianDailyPosts(): Promise<BlogPost[]> {
  const clock = await russianDailyClock(Math.max(...drafts.map((post) => post.slot)));
  const launchDate = clock.preview ? RUSSIAN_REVIEW_LAUNCH_DATE : productionLaunch;
  if (typeof launchDate !== "string" || !validDay(launchDate)) return [];

  return russianReleasePlan(drafts, launchDate, publicBlogTime(clock.now), clock.preview).flatMap((item) => {
    if (!item.released) return [];
    const draft = draftsBySlug.get(item.slug)!;
    return [{
      slug: draft.slug,
      title: draft.title,
      metaTitle: draft.title + " | ESHSIRE",
      description: draft.description,
      heroImage: draft.heroImage,
      heroCaption: draft.heroCaption,
      ogImage: draft.heroImage,
      imageAlt: draft.imageAlt,
      targetKeyword: draft.targetKeyword,
      inquiryProducts: draft.inquiryProducts,
      readMinutes: draft.readMinutes,
      date: item.at.slice(0, 10),
      publishedAt: item.at,
      publisher: "ESHSIRE",
      author: "ESHSIRE",
      language: "ru",
      productCategory: draft.track === "spc" ? "SPC-покрытия" : "Стеновые панели",
      blocks: draft.blocks,
    }];
  });
}
