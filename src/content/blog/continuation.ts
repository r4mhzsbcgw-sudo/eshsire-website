import type { Locale } from "@/i18n/locales";
import type { BlogBlock, BlogPost } from "./types";
import { getContinuationEntries } from "./editorial-continuation.mjs";
import type part1 from "../../../content/blog/continuation-2027-part-1.json";
import { parseProductInterest, type ProductInterest } from "../../lib/inquiries/types";

const plain = (text: string) => text.replaceAll("**", "").trim();

export function continuationBlocks(body: string): BlogBlock[] {
  const blocks: BlogBlock[] = [];
  for (const paragraph of body.split(/\n\s*\n/).filter(Boolean)) {
    const lines = paragraph.trim().split("\n");
    if (lines[0].startsWith("### ")) {
      blocks.push({ type: "h2", text: plain(lines.shift()!.slice(4)) });
    }
    if (lines[0]?.startsWith("|")) {
      const cells = (line: string) => line.trim().slice(1, -1).split("|").map(plain);
      const headers = cells(lines.shift()!);
      if (lines[0] && /^\|[\s:|-]+\|$/.test(lines[0])) lines.shift();
      blocks.push({ type: "table", headers, rows: lines.map(cells) });
      continue;
    }
    const text = plain(lines.join(" "));
    if (!text) continue;
    const faq = text.match(/^(FAQ: [^?]+\?|Вопрос: [^?]+\?)\s*(.*)$/);
    if (faq) {
      blocks.push({ type: "h3", text: faq[1] });
      if (faq[2]) blocks.push({ type: "p", text: faq[2] });
      continue;
    }
    const matches = [...text.matchAll(/\[([^\]]+)\]\((\/[^\s)]+)\)/g)];
    if (!matches.length) {
      blocks.push({ type: "p", text });
      continue;
    }
    const segments: Array<string | {link: string; href: string}> = [];
    let offset = 0;
    for (const match of matches) {
      const start = match.index!;
      if (start > offset) segments.push(text.slice(offset, start));
      segments.push({link: match[1], href: match[2].replace(/^\/(en|ru)(?=\/)/, "")});
      offset = start + match[0].length;
    }
    if (offset < text.length) segments.push(text.slice(offset));
    blocks.push({type: "rich-p", segments});
  }
  return blocks;
}

export function getContinuationPosts(locale: Locale, now: number): BlogPost[] {
  return (getContinuationEntries(locale, now) as typeof part1).map((r): BlogPost => ({
    slug: r.slug,
    title: r.title,
    metaTitle: r.metaTitle,
    description: r.description,
    date: r.date,
    publishDate: r.date,
    publishedAt: new Date(r.proposedPublishAt).toISOString(),
    editorialContinuation: true,
    language: r.locale,
    author: "ESHSIRE",
    publisher: "ESHSIRE",
    status: "scheduled",
    approvedForPublish: true,
    isPlaceholder: false,
    targetKeyword: r.keyword,
    inquiryProducts: r.products.map(parseProductInterest).filter((p): p is ProductInterest => Boolean(p)),
    productCategory: r.track === "EN-SPC" ? "SPC" : r.track === "EN-WALL" ? "Wall panels" : "Закупки",
    publishSlot: r.track === "EN-SPC" ? "flooring" : r.track === "EN-WALL" ? "wall-panel" : undefined,
    heroImage: r.imagePath,
    ogImage: r.imagePath,
    imageAlt: r.alt,
    heroCaption: r.caption,
    internalLinks: r.links.map(link => link.path),
    readMinutes: Math.max(1, Math.ceil(r.words / 200)),
    blocks: continuationBlocks(r.body),
  }));
}
