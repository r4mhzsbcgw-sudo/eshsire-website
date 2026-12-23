import queueData from "../../../content/blog/blogQueue.en.json";
import { applyBlogImageAssignment } from "./image-plan";
import { beijingToday, isBlogQueueEntryPublishable } from "./publishing";
import { englishEffectiveDay } from "./editorial-recovery.mjs";
import type { BlogBlock, BlogPost, BlogQueueEntry } from "./types";

const queueEntries = queueData.entries as BlogQueueEntry[];

function markdownBodyToBlocks(body: string): BlogBlock[] {
  const blocks: BlogBlock[] = [];
  const paragraph: string[] = [];
  let listItems: string[] = [];
  let tableRows: string[][] = [];

  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    if (text) blocks.push({ type: "p", text });
    paragraph.length = 0;
  };
  const flushList = () => {
    if (listItems.length) blocks.push({ type: "ul", items: listItems });
    listItems = [];
  };
  const flushTable = () => {
    if (tableRows.length >= 2) {
      blocks.push({ type: "table", headers: tableRows[0], rows: tableRows.slice(1) });
    }
    tableRows = [];
  };

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    // The detail page already renders the article title as its H1.
    if (line.startsWith("# ")) continue;
    if (!line) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }
    if (/^\|.*\|$/.test(line)) {
      flushParagraph();
      flushList();
      const cells = line.slice(1, -1).split("|").map((cell) => cell.trim());
      if (!cells.every((cell) => /^:?-{3,}:?$/.test(cell))) tableRows.push(cells);
      continue;
    }
    flushTable();
    if (line.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      listItems.push(line.replace(/^[-*]\s+/, ""));
      continue;
    }
    flushList();
    paragraph.push(line.replace(/^#\s+/, ""));
  }

  flushParagraph();
  flushList();
  flushTable();
  return blocks;
}

function queueEntryToBlogPost(entry: BlogQueueEntry): BlogPost {
  const effectiveDate = englishEffectiveDay(entry) ?? entry.publishDate;
  const blocks = markdownBodyToBlocks(entry.body);
  if(entry.evidenceFigure){
    const at=blocks.findIndex(block=>block.type==="h2");
    blocks.splice(at<0?1:at,0,{type:"process-diagram",...entry.evidenceFigure});
  }
  const ctaTitle = entry.cta.title || entry.cta.label || "";
  const ctaText = entry.cta.text || ctaTitle;
  if (entry.faq.length) {
    blocks.push({ type: "h2", text: "Frequently Asked Questions" });
    for (const item of entry.faq) {
      blocks.push({ type: "h3", text: item.question });
      blocks.push({ type: "p", text: item.answer });
    }
  }
  if (ctaTitle) {
    blocks.push({ type: "cta", title: ctaTitle, text: ctaText });
  }

  const wordCount = entry.body.trim().split(/\s+/).length;
  return applyBlogImageAssignment({
    slug: entry.slug,
    title: entry.title,
    metaTitle: entry.metaTitle,
    description: entry.metaDescription || entry.excerpt,
    date: effectiveDate,
    publishDate: effectiveDate,
    publishGroupDate: effectiveDate,
    publishSlot: entry.publishSlot,
    contentType: entry.contentType,
    contentAngle: entry.contentAngle,
    primaryTopic: entry.primaryTopic,
    imageTopic: entry.imageTopic,
    applicationScenario: entry.applicationScenario,
    approvedForPublish: entry.approvedForPublish,
    isPlaceholder: false,
    language: "en",
    author: "ESHSIRE",
    productCategory: entry.category,
    inquiryProducts: entry.inquiryProducts,
    targetKeyword: entry.targetKeyword,
    internalLinks: entry.internalLinks.map((link) =>
      typeof link === "string" ? link : link.href
    ),
    ctaType: ctaTitle,
    status: entry.status,
    readMinutes: Math.max(1, Math.ceil(wordCount / 200)),
    heroCaption: entry.editorialRevision ? entry.featuredImage?.caption : undefined,
    heroImage: "",
    ogImage: "",
    blocks,
  }, entry.dayNumber, entry.publishSlot, entry.imageTopic, entry.featuredImage ? {
    featuredImage: entry.featuredImage,
    inlineImages: (entry.inlineImages || []).map(({ src, alt, caption }) => ({ src, alt, caption })),
  } : undefined);
}

export function getPublishableQueuePosts(today = beijingToday()): BlogPost[] {
  return queueEntries
    .filter((entry) => isBlogQueueEntryPublishable(entry, today))
    .map(queueEntryToBlogPost);
}

export function getBlogQueueEntries(): BlogQueueEntry[] {
  return [...queueEntries];
}
