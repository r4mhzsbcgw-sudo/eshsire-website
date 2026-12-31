import type { BlogQueueEntry } from "./types";
import { englishEffectiveDay } from "./editorial-recovery.mjs";

const MINIMUM_COMPLETE_BODY_CHARACTERS = 1000;

export function beijingToday(now = Date.now()): string {
  return new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function hasCompleteQueueBody(entry: BlogQueueEntry): boolean {
  return !entry.isPlaceholder &&
    typeof entry.body === "string" &&
    entry.body.replace(/\s+/g, " ").trim().length >= MINIMUM_COMPLETE_BODY_CHARACTERS;
}

export function isBlogQueueEntryPublishable(entry: BlogQueueEntry, today = beijingToday()): boolean {
  const effectiveDay = englishEffectiveDay(entry);
  return entry.locale === "en" &&
    (entry.status === "scheduled" || entry.status === "published") &&
    entry.approvedForPublish === true &&
    /^\d{4}-\d{2}-\d{2}$/.test(entry.publishDate) &&
    effectiveDay !== null && effectiveDay <= today &&
    hasCompleteQueueBody(entry);
}
