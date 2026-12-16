/** Real, crawlable archive pages; never ship the entire article library to the client. */
export const BLOG_PAGE_SIZE = 24;
export function blogArchivePath(locale: string, page: number): string {
  return `/${locale}/blog${page > 1 ? `?page=${page}` : ""}`;
}
export function blogPageNumber(value: string | string[] | undefined): number {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9]\d{0,4}$/.test(value)) return 0;
  return Number(value);
}
