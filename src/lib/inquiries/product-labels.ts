import { localizedRange } from "@/content/product-range";
import type { Locale } from "@/i18n/locales";
import type { ProductInterest } from "./types";

const rangeKeys: Partial<Record<ProductInterest, string>> = {
  "spc-flooring":"spc", "lvt-flooring":"lvt", "wpc-wall-panels":"wpc",
  "bamboo-wood-fiber-wall-panels":"bamboo", "carbon-crystal-wall-panels":"carbon",
  "pvc-ceiling":"pvc", accessories:"accessories",
};

// Reuse the existing 16-language product navigation and form dictionaries.
export function productInterestLabel(product: ProductInterest | undefined, locale: Locale,
  labels: Partial<Record<ProductInterest, string>>, unspecified: string): string {
  if (!product) return unspecified;
  const key = rangeKeys[product];
  return (key ? localizedRange(locale).find(item => item.key === key)?.label : undefined)
    ?? labels[product] ?? unspecified;
}
