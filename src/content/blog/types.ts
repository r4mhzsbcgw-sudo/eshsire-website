export type BlogBlock =
  | { type: "process-diagram"; title: string; caption: string; steps: Array<{label:string; detail:string}> }
  | { type: "p"; text: string }
  | { type: "rich-p"; segments: Array<string | { link: string; href: string }> }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "img"; src: string; alt: string; caption?: string }
  | { type: "cta"; title?: string; text?: string; variant?: "default" | "factory-quote" | "b2b-procurement" };

export type ArticleSlot = "morning" | "afternoon" | "evening";
export type BlogStatus = "draft" | "scheduled" | "published";
export type BlogPublishSlot = "flooring" | "wall-panel";
export type BlogContentType =
  | "buyer-guide"
  | "product-introduction"
  | "product-comparison"
  | "application-scenario"
  | "factory-qc"
  | "oem-distributor"
  | "packaging-logistics"
  | "installation-accessories"
  | "decision-support"
  | "company-capability"
  | "factory-story"
  | "product-spotlight";

export type BlogQueueEntry = {
  dayNumber: number;
  locale: "en";
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  targetKeyword: string;
  inquiryProducts?: import("../../lib/inquiries/types").ProductInterest[];
  evidenceFigure?: {title:string; caption:string; steps:Array<{label:string; detail:string}>};
  secondaryKeywords: string[];
  publishDate: string;
  publishGroupDate?: string;
  publishSlot?: BlogPublishSlot;
  contentType?: BlogContentType;
  contentAngle?: string;
  primaryTopic?: string;
  imageTopic?: string;
  applicationScenario?: string;
  status: BlogStatus;
  approvedForPublish: boolean;
  excerpt: string;
  category: string;
  tags: string[];
  relatedProducts: string[];
  internalLinks: Array<string | { label: string; href: string }>;
  body: string;
  faq: Array<{ question: string; answer: string }>;
  cta: { label?: string; title?: string; text?: string; href: string };
  isPlaceholder: boolean;
  editorialRevision?: { issue: number; record?: string; review: string; method: string };
  featuredImage?: { src: string; alt: string; caption: string };
  inlineImages?: Array<{
    src: string;
    alt: string;
    caption: string;
    position: "after-introduction" | "before-final-recommendation";
  }>;
};

export type BlogPost = {
  slug: string;
  title: string;
  metaTitle?: string;
  description: string;
  date: string;
  publishedAt?: string;
  factoryEditorialDate?: string;
  editorialContinuation?: boolean;
  publisher?: string;
  publishDate?: string;
  approvedForPublish?: boolean;
  isPlaceholder?: boolean;
  language?: string;
  author?: string;
  productCategory?: string;
  inquiryProducts?: import("../../lib/inquiries/types").ProductInterest[];
  targetKeyword?: string;
  imageAlt?: string;
  internalLinks?: string[];
  ctaType?: string;
  status?: BlogStatus;
  publishGroupDate?: string;
  publishSlot?: BlogPublishSlot;
  contentType?: BlogContentType;
  contentAngle?: string;
  primaryTopic?: string;
  imageTopic?: string;
  applicationScenario?: string;
  readMinutes: number;
  heroImage: string;
  heroCaption?: string;
  ogImage: string;
  hideTopHero?: boolean;
  slot?: ArticleSlot;
  blocks: BlogBlock[];
};
