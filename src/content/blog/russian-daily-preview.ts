import "server-only";
import { headers } from "next/headers";
import {
  parseRussianReviewTime,
  RUSSIAN_REVIEW_HEADER,
} from "./russian-daily-schedule.mjs";

export async function explicitBlogReviewTime() {
  if (process.env.VERCEL_ENV !== "preview") return null;
  return parseRussianReviewTime((await headers()).get(RUSSIAN_REVIEW_HEADER));
}

export async function russianDailyClock() {
  if (process.env.VERCEL_ENV !== "preview") {
    return { preview: false, now: Date.now() };
  }
  const explicitTime = await explicitBlogReviewTime();
  return {
    preview: true,
    now: explicitTime ?? Date.now(),
  };
}
