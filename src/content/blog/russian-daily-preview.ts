import "server-only";
import { headers } from "next/headers";
import {
  parseRussianReviewTime,
  RUSSIAN_REVIEW_HEADER,
  RUSSIAN_REVIEW_LAUNCH_DATE,
  russianReleaseAt,
} from "./russian-daily-schedule.mjs";

export function russianDailyClock(slotCount: number) {
  if (process.env.VERCEL_ENV !== "preview") {
    return { preview: false, now: Date.now() };
  }
  const explicitTime = parseRussianReviewTime(headers().get(RUSSIAN_REVIEW_HEADER));
  return {
    preview: true,
    now: explicitTime ?? Date.parse(russianReleaseAt(RUSSIAN_REVIEW_LAUNCH_DATE, slotCount)),
  };
}
