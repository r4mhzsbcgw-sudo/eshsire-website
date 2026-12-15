import type { Locale } from "@/i18n/locales";
import type { BlogBlock, BlogPost } from "./types";
import series from "./factory-editorial.json";

export const factoryEditorialLocales = ["zh", "en", "ru", "ar"] as const;
type EditorialLocale = (typeof factoryEditorialLocales)[number];

type Edition = {
  title: string;
  keyword: string;
  alt: string;
  sections: { heading?: string; paragraphs: string[] }[];
};

type Release = {
  date: string;
  slug: string;
  hero: string;
  category: string;
  links: string[];
  editions: Record<EditorialLocale, Edition>;
};

const releases: Release[] = series;

export const factoryEditorialSlugs = new Set(releases.map(({ slug }) => slug));

const cta: Record<EditorialLocale, string> = {
  zh: "向 ESHSIRE 工厂询价与索样",
  en: "Ask the ESHSIRE factory for samples and pricing",
  ru: "Запросить образцы и цены у ESHSIRE",
  ar: "اطلب العينات وعرض السعر من مصنع ESHSIRE",
};

export function getFactoryEditorialPosts(locale: Locale, today: string): BlogPost[] {
  if (!factoryEditorialLocales.some((code) => code === locale)) return [];
  const code = locale as EditorialLocale;
  return releases.filter((release) => release.date <= today).map((release) => {
    const edition = release.editions[code];
    const slot = release.category === "wall-panel" ? "wall-panel" : "flooring";
    const blocks: BlogBlock[] = edition.sections.flatMap(({ heading, paragraphs }): BlogBlock[] => [
      ...(heading ? [{ type: "h2" as const, text: heading }] : []),
      ...paragraphs.map((text) => ({ type: "p" as const, text })),
    ]);
    blocks.push({ type: "cta", title: cta[code] });
    return {
      slug: release.slug,
      title: edition.title,
      description: edition.sections[0].paragraphs[0],
      targetKeyword: edition.keyword,
      author: "ESHSIRE",
      language: code,
      date: release.date,
      publishDate: release.date,
      publishSlot: slot,
      productCategory: slot === "wall-panel" ? "Wall Panels" : release.links.includes("/lvt-flooring") && !release.links.includes("/spc-flooring") ? "LVT Flooring" : "SPC Flooring",
      status: "published",
      heroImage: release.hero,
      ogImage: release.hero,
      imageAlt: edition.alt,
      internalLinks: release.links,
      readMinutes: Math.max(2, Math.ceil(blocks.reduce((sum, block) => sum + ("text" in block ? (block.text?.length ?? 0) : 0), 0) / (code === "zh" ? 300 : 900))),
      blocks,
    };
  });
}
