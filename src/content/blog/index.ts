import type { Locale } from "@/i18n/locales";
import { getAllBlogSlugs as getBlogSlugs } from "./slugs";
import { chooseReliableSupplierPostEn } from "./choose-reliable-supplier.en";
import { sevenMistakesPostEn } from "./seven-mistakes.en";
import { spcSupplierManufacturerPostEn } from "./spc-supplier-manufacturer.en";
import { activeGeneratedPosts } from "./generated/active-registry";
import editions from "./buyer-editions.json";
import { sprint1ApprovedBlogPosts } from "./approved-sprint-1";
import { getPublishableQueuePosts } from "./queue";
import { russianSpcPosts } from "./russian-spc";
import { getRussianDailyPosts } from "./russian-daily";
import { applyBlogImageAssignment } from "./image-plan";
import { beijingToday } from "./publishing";
import type { BlogPost } from "./types";
import { getContinuationPosts } from "./continuation";
import { publicBlogDay } from "./editorial-hold.mjs";
import { explicitBlogReviewTime } from "./russian-daily-preview";
import { factoryEditorialSlugs, withFactoryEditorialPosts } from "./factory-editorial";

const manualNative = {
  en: [
    ...sprint1ApprovedBlogPosts.map((post) => {
      if (post.slug === "spc-flooring-thickness-guide-for-distributors") {
        return applyBlogImageAssignment(post, 1);
      }
      if (post.slug === "4mm-vs-5mm-vs-6mm-spc-flooring") {
        return applyBlogImageAssignment(post, 2);
      }
      return post;
    }),
    spcSupplierManufacturerPostEn,
    chooseReliableSupplierPostEn,
    sevenMistakesPostEn,
  ],
} as const;

function sortByDateDesc(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

function blockTextLength(block: BlogPost["blocks"][number]): number {
  if ("text" in block && block.text) return block.text.trim().length;
  if ("items" in block) return block.items.join(" ").trim().length;
  if ("segments" in block) {
    return block.segments
      .map((segment) => (typeof segment === "string" ? segment : segment.link))
      .join(" ")
      .trim().length;
  }
  return 0;
}

function hasApprovedBody(post: BlogPost): boolean {
  if (post.isPlaceholder) return false;
  if (!post.blocks.length) return false;
  const bodyTextLength = post.blocks.reduce((total, block) => total + blockTextLength(block), 0);
  return bodyTextLength >= 500 && !post.description.toLowerCase().includes("scheduled placeholder");
}

export function isBlogPostVisible(post: BlogPost, today = beijingToday()): boolean {
  const status = post.status ?? "published";
  const publishDate = post.publishDate ?? post.date;
  if (publishDate > publicBlogDay(today)) return false;
  if (status === "draft") return false;
  if (!hasApprovedBody(post)) return false;
  if (status === "published") return true;
  return status === "scheduled" && post.approvedForPublish === true;
}

// Reviewed legacy article assets, localized separately from the article title.
// The photo is contextual, not evidence of the model or an order's status.
const legacyImageLabels: Record<string, Partial<Record<Locale,string>>> = {
  '/images/home/factory/01-production.jpg':{zh:'工厂内设备与工作区域',es:'Maquinaria y zonas de trabajo de una fábrica',fr:'Machines et zones de travail en usine',ar:'آلات ومناطق عمل داخل المصنع'},
  '/images/home/factory/carton-staging.webp':{zh:'仓储区内整齐摆放的包装件',es:'Bultos agrupados en una zona de almacén',fr:'Colis regroupés dans une zone de stockage',ar:'طرود مجمعة في منطقة التخزين'},
  '/images/home/factory/container-loading.webp':{zh:'装入集装箱的纸箱',es:'Cajas apiladas dentro de un contenedor',fr:'Cartons empilés dans un conteneur',ar:'صناديق مرصوصة داخل حاوية'},
  '/images/content-library/spc-flooring/spc-flooring-spc-img-0026-2bbf77d7.webp':{zh:'托盘上堆叠的 SPC 地板彩箱',es:'Cajas de suelo SPC sobre un palé',fr:'Cartons de lames SPC sur une palette',ar:'صناديق أرضيات SPC على منصة نقالة'},
  '/images/content-library/spc-flooring/spc-flooring-spc-img-0008-fa3f70c0.webp':{zh:'木纹地板样板及可见边缘',es:'Muestras de suelo con veta de madera y cantos visibles',fr:'Échantillons de lames aspect bois aux chants visibles',ar:'عينات أرضيات بنقشة الخشب مع حواف ظاهرة'},
  '/images/content-library/spc-flooring/spc-flooring-1784365386-164b5409.webp':{zh:'深浅不同的木纹地板样板',es:'Muestras de suelo con vetas claras y oscuras',fr:'Échantillons de lames avec des décors bois clairs et foncés',ar:'عينات أرضيات بتدرجات خشبية فاتحة وداكنة'},
};
const legacyImageCaveat: Partial<Record<Locale,string>> = {zh:'资料参考图，并非特定型号、订单或检测结果的证明。',es:'Imagen de referencia; no acredita un modelo, pedido ni resultado de ensayo concreto.',fr:'Image de référence, sans validation d’un modèle, d’une commande ou d’un résultat d’essai précis.',ar:'صورة مرجعية لا تثبت طرازاً أو طلباً محدداً أو نتيجة اختبار.'};

function edition(post: BlogPost, locale: Locale): BlogPost {
  const english = { ...post, language: "en" };
  const versions: Partial<Record<Locale, string[]>> = editions[post.slug as keyof typeof editions];
  const copy = versions?.[locale];
  if (!copy) return english;
  if (locale === "en") {
    const blocks = [...post.blocks];
    blocks.splice(1, 0, { type: "p", text: copy[0] });
    return { ...english, blocks };
  }
  const [title, intro, action, example, heading, conclusion] = copy;
  const extended = locale === "fr" || locale === "ar";
  const imageLabel=legacyImageLabels[post.heroImage]?.[locale];
  return {
    ...post, title, metaTitle: title + " | ESHSIRE", description: intro,
    language: locale, author: "ESHSIRE", readMinutes: 1, productCategory: post.productCategory ?? "SPC",
    targetKeyword: title,
    imageAlt: imageLabel ?? title,
    heroCaption: imageLabel ? legacyImageCaveat[locale] : undefined,
    blocks: [
      { type: "p", text: intro },
      { type: "h2", text: extended ? action : locale === "zh" ? "采购核对与示例" : "Comprobación y ejemplo de compra" },
      { type: "p", text: extended ? example : action },
      ...(extended ? [{ type: "h2" as const, text: heading }] : []),
      { type: "p", text: extended ? conclusion : example },
    ],
  };
}

function buildPostsForLocale(locale: Locale, today: string): BlogPost[] {
  const queuePosts = locale === "en" ? getPublishableQueuePosts(today) : [];
  // Apply the publication rules to the source before selecting a concise native edition.
  const originals = [...activeGeneratedPosts, ...manualNative.en]
    .filter(post => isBlogPostVisible(post, today))
    .map(post => edition(post, locale))
    .filter(post => (locale !== "fr" && locale !== "ar") || post.language === locale);
  // Queue already applies its approved effective date; do not apply the old
  // generic editorial freeze a second time to recovered posts.
  return sortByDateDesc(withFactoryEditorialPosts(locale, today, [...originals, ...queuePosts.filter(hasApprovedBody)]));
}

const postsByLocale = new Map<Locale, { date: string; posts: BlogPost[] }>();

export async function getBlogPosts(locale: Locale, today = beijingToday()): Promise<BlogPost[]> {
  // Only protected Preview requests can simulate a release boundary.
  const reviewTime = await explicitBlogReviewTime();
  if (reviewTime !== null) today = beijingToday(reviewTime);
  const continuation = getContinuationPosts(locale, reviewTime ?? Date.now());
  if (locale === "ru") {
    return sortByDateDesc(withFactoryEditorialPosts(locale, today, [
      ...russianSpcPosts.filter((post) => isBlogPostVisible(post, today)),
      ...await getRussianDailyPosts(),
      ...continuation,
    ]));
  }
  const cached = postsByLocale.get(locale);
  if (cached?.date === today) return sortByDateDesc([...cached.posts, ...continuation]);
  const posts = buildPostsForLocale(locale, today);
  postsByLocale.set(locale, { date: today, posts });
  return sortByDateDesc([...posts, ...continuation]);
}

export async function getBlogPost(slug: string, locale: Locale): Promise<BlogPost | undefined> {
  return (await getBlogPosts(locale)).find((p) => p.slug === slug);
}

export function getAllBlogSlugs(): string[] {
  return [...new Set([...getBlogSlugs(), ...factoryEditorialSlugs, ...russianSpcPosts.map((post) => post.slug)])];
}

export { blogSlugs } from "./slugs";
