// Only controlled page identifiers may enter URLs, receipt attribution or analytics.
export const INQUIRY_SOURCE_PAGES = [
  "spc-flooring", "lvt-flooring", "wall-panels", "accessories", "oem-service", "factory",
  "spc-flooring-for-distributors", "spc-flooring-container-loading", "spc-flooring-oem-manufacturer",
  "wall-panel-supplier-china", "mixed-container-spc-flooring-wall-panels",
] as const;
export type InquirySourcePage = (typeof INQUIRY_SOURCE_PAGES)[number];
export function parseInquirySourcePage(value: unknown): InquirySourcePage | undefined {
  return typeof value === "string" ? INQUIRY_SOURCE_PAGES.find(page=>page===value) : undefined;
}
