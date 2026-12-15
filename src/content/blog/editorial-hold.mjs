// Preserve the pages already live on 15 December (Beijing time). New releases
// require a reviewed schedule before this hold is removed.
export const BLOG_HOLD_LAST_PUBLIC_DAY = "2026-12-15";
const endOfLastPublicDay = Date.parse("2026-12-15T15:59:59.999Z");

export function publicBlogDay(day) {
  return day > BLOG_HOLD_LAST_PUBLIC_DAY ? BLOG_HOLD_LAST_PUBLIC_DAY : day;
}

export function publicBlogTime(now) {
  return Math.min(now, endOfLastPublicDay);
}
