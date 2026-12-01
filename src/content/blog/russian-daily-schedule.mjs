const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
export const RUSSIAN_REVIEW_LAUNCH_DATE = "2026-12-01";
export const RUSSIAN_REVIEW_HEADER = "x-eshsire-ru-blog-review-time";
export const RUSSIAN_REVIEW_PARAM = "ruBlogAt";
export const RUSSIAN_LOW_STOCK_DAYS = 7;

/** @param {unknown} value */
export function validDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/** @param {string} launchDate @param {number} ordinal One-based, starting the day after launch. */
export function russianReleaseAt(launchDate, ordinal) {
  if (!validDay(launchDate) || !Number.isInteger(ordinal) || ordinal < 1) {
    throw new Error("Expected a Moscow launch date and positive release day");
  }
  // Moscow 09:00 (UTC+3) is Beijing 14:00 (UTC+8).
  return new Date(Date.parse(launchDate + "T06:00:00Z") + DAY * ordinal).toISOString();
}

/** @param {Array<{slot: number, slug: string, review: string}>} posts @param {string} launchDate @param {number} now @param {boolean} [simulateApproval] */
export function russianReleasePlan(posts, launchDate, now, simulateApproval = false) {
  return posts.map((post) => {
    const at = russianReleaseAt(launchDate, post.slot);
    const approved = post.review === "approved" || (simulateApproval && post.review === "awaiting-approval");
    return { slug: post.slug, at, approved, released: approved && Date.parse(at) <= now };
  });
}

/** @param {ReturnType<typeof russianReleasePlan>} plan @param {number} now */
export function russianConsecutiveStock(plan, now) {
  let days = 0;
  for (const item of plan) {
    if (Date.parse(item.at) <= now) continue;
    if (!item.approved) break;
    days += 1;
  }
  return days;
}

/** @param {string | null} raw */
export function parseRussianReviewTime(raw) {
  if (!raw || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(raw) || !validDay(raw.slice(0, 10))) return null;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : null;
}
