"use client";

import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { useLocale } from "@/context/LocaleContext";
import type { Locale } from "@/i18n/locales";
import { localizedPath } from "@/i18n/navigation";
import { getWhatsAppUrl, siteConfig } from "@/lib/config";
import { getBlogProcurementLabels } from "@/content/blog/b2b-blocks";
import type { BlogBlock, BlogPost } from "@/content/blog/types";

function resolveHref(locale: Locale, href: string) {
  if (href.startsWith("/#")) {
    return `${localizedPath(locale, "/")}${href.slice(1)}`;
  }
  if (href.startsWith("/")) {
    return localizedPath(locale, href);
  }
  return href;
}

function RichParagraph({
  segments,
  locale,
}: {
  segments: Array<string | { link: string; href: string }>;
  locale: Locale;
}) {
  return (
    <p className="mt-4 text-base leading-relaxed text-industrial-light">
      {segments.map((seg, i) =>
        typeof seg === "string" ? (
          <span key={i}>{seg}</span>
        ) : (
          <Link
            key={i}
            href={resolveHref(locale, seg.href)}
            className="font-semibold text-accent hover:underline"
          >
            {seg.link}
          </Link>
        )
      )}
    </p>
  );
}

function BlogBlockView({
  block,
  locale,
}: {
  block: BlogBlock;
  locale: Locale;
}) {
  switch (block.type) {
    case "p":
      return <p className="mt-4 text-base leading-relaxed text-industrial-light">{block.text}</p>;
    case "rich-p":
      return <RichParagraph segments={block.segments} locale={locale} />;
    case "h2":
      return <h2 className="mt-10 text-2xl font-bold text-white md:text-3xl">{block.text}</h2>;
    case "h3":
      return <h3 className="mt-6 text-lg font-bold text-accent">{block.text}</h3>;
    case "ul":
      return (
        <ul className="mt-4 space-y-2 pl-5">
          {block.items.map((item) => (
            <li key={item} className="list-disc text-industrial-light">
              {item}
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="mt-6 w-full overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="bg-white/10 text-white">
              <tr>
                {block.headers.map((header, index) => (
                  <th key={`${header}-${index}`} className="whitespace-nowrap px-4 py-3 font-semibold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-white/10">
                  {block.headers.map((_, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-3 align-top text-industrial-light">{row[cellIndex] ?? ""}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "img":
      return (
        <figure className="mt-8 overflow-hidden rounded-xl border border-white/10">
          <div className="relative aspect-[16/10] w-full">
            <Image
              src={block.src}
              alt={block.alt}
              title={block.alt}
              fill
              loading="lazy"
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>
          {block.caption && (
            <figcaption className="border-t border-white/10 bg-industrial-dark/60 px-4 py-3 text-center text-sm text-industrial-mist">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    case "cta":
      return null;
    default:
      return null;
  }
}

function ArticleCta({
  block,
  locale,
  dict,
}: {
  block: Extract<BlogBlock, { type: "cta" }>;
  locale: Locale;
  dict: ReturnType<typeof useLocale>["dict"];
}) {
  const title = block.title ?? dict.blog.ctaTitle;
  const text = block.text ?? dict.blog.ctaDesc;
  const quoteHref = localizedPath(locale, locale === "ru" ? "/contact#quote-form" : "/contact");

  if (block.variant === "b2b-procurement") {
    const labels = getBlogProcurementLabels(locale);
    return (
      <div className="mt-12 rounded-xl border border-accent/30 bg-accent/5 p-8 text-center">
        <h2 className="text-xl font-bold text-white md:text-2xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-industrial-light md:text-base">{text}</p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
          <Link
            href={localizedPath(locale, "/contact")}
            className="inline-block border border-accent bg-accent px-6 py-3 text-sm font-semibold text-industrial-dark hover:bg-white"
          >
            {labels.requestPriceList}
          </Link>
          <a
            href={getWhatsAppUrl(locale, "Hello, I need a 40HQ container quotation for SPC flooring.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
          >
            {labels.containerQuotation}
          </a>
          <Link
            href={localizedPath(locale, "/contact")}
            className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
          >
            {labels.bulkOrderPricing}
          </Link>
        </div>
      </div>
    );
  }

  if (block.variant === "factory-quote") {
    return (
      <div className="mt-12 rounded-xl border border-accent/30 bg-accent/5 p-8 text-center">
        <h2 className="text-xl font-bold text-white md:text-2xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-industrial-light md:text-base">{text}</p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <a
            href={getWhatsAppUrl(locale)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block border border-accent bg-accent px-6 py-3 text-sm font-semibold text-industrial-dark hover:bg-white"
          >
            {dict.blog.whatsappInquiry}
          </a>
          <a
            href={`mailto:${siteConfig.email}`}
            className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
          >
            {dict.blog.emailUs}
          </a>
          <Link
            href={localizedPath(locale, "/contact")}
            className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
          >
            {dict.blog.getFreeQuote}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12 rounded-xl border border-accent/30 bg-accent/5 p-8 text-center">
      <h2 className="text-xl font-bold text-white">{title}</h2>
      <p className="mt-3 text-sm text-industrial-light">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={quoteHref}
          className="inline-block border border-accent bg-accent px-6 py-3 text-sm font-semibold text-industrial-dark hover:bg-white"
        >
          {locale === "ru" ? dict.common.requestQuote : dict.common.requestCatalog}
        </Link>
        <a
          href={getWhatsAppUrl(locale)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
        >
          WhatsApp {siteConfig.phone}
        </a>
      </div>
    </div>
  );
}

const relatedBlogLinks = [
  {
    slug: "spc-flooring-supplier-manufacturer-china",
    label: "SPC flooring supplier selection",
  },
  {
    slug: "choose-reliable-spc-flooring-supplier-china-2026",
    label: "Choosing a reliable China supplier",
  },
  {
    slug: "7-mistakes-importing-spc-flooring-from-china",
    label: "Common importing mistakes",
  },
  {
    slug: "load-40hq-container-spc-flooring-export",
    label: "40HQ container loading guide",
  },
];

function BlogInternalLinks({ post, locale }: { post: BlogPost; locale: Locale }) {
  if (locale === "ru") {
    return (
      <aside className="mt-12 border-t border-white/10 pt-8">
        <h2 className="text-xl font-bold text-white">Полезные страницы</h2>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-accent">
          <Link href="/ru/blog">Все статьи о закупках</Link>
          {post.productCategory === "Стеновые панели" ? <>
            <Link href="/ru/wall-panels">Стеновые панели</Link>
            <Link href="/ru/wall-panel-supplier-china">Поставщик стеновых панелей из Китая</Link>
          </> : <>
          <Link href="/ru/spc-flooring/specs">Характеристики SPC</Link>
          <Link href="/ru/spc-flooring">Замковые покрытия SPC</Link>
          <Link href="/ru/spc-flooring-for-distributors">Каталог и условия оптовых поставок</Link>
          </>}
        </div>
      </aside>
    );
  }

  const related = relatedBlogLinks.filter((item) => item.slug !== post.slug).slice(0, 2);
  const productLinks = post.internalLinks?.length
    ? post.internalLinks.map((href) => ({ href: href.replace(/^\/(en|zh|es)/, ""), label: href }))
    : [
        { href: "/spc-flooring", label: "SPC flooring specifications and OEM options" },
        { href: "/about", label: "About ESHSIRE factory capability" },
        { href: "/contact", label: "Contact ESHSIRE for samples and quotation" },
      ];

  return (
    <aside className="mt-12 border-t border-white/10 pt-8">
      <h2 className="text-xl font-bold text-white">Related product links</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {productLinks.map((item) => (
          <Link
            key={item.href}
            href={localizedPath(locale, item.href)}
            className="glass-card-hover p-4 text-sm font-semibold text-accent"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold text-white">Related articles</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {related.map((item) => (
          <Link
            key={item.slug}
            href={localizedPath(locale, `/blog/${item.slug}`)}
            className="glass-card-hover p-4 text-sm font-semibold text-accent"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </aside>
  );
}

export function BlogPostContent({ post, contentLocale }: { post: BlogPost; contentLocale: Locale }) {
  const { locale, dict } = useLocale();
  const contentsLabel = locale === "ru" ? "Содержание" : "Table of contents";
  const toc = post.blocks.filter((block): block is Extract<BlogBlock, { type: "h2" }> => block.type === "h2");

  return (
    <article lang={contentLocale === locale ? undefined : contentLocale} dir={contentLocale === "en" ? "ltr" : undefined} className="section-padding">
      <div className="mx-auto max-w-3xl">
        <FadeIn>
          <p className="section-label">{dict.blog.label}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl lg:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-sm text-industrial-mist">
            {post.date} | {post.author ?? "ESHSIRE"} | {post.readMinutes} {dict.blog.readTimeUnit}
          </p>
          {post.productCategory && (
            <span className="mt-4 inline-flex rounded border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
              {post.productCategory}
            </span>
          )}
        </FadeIn>

        {!post.hideTopHero && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-xl border border-white/10">
            <Image
              src={post.heroImage}
              alt={post.imageAlt ?? post.title}
              title={post.imageAlt ?? post.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>
        )}

        {toc.length > 0 && (
          <nav className="mt-8 rounded-xl border border-white/10 bg-white/5 p-5" aria-label={contentsLabel}>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">{contentsLabel}</h2>
            <ol className="mt-3 space-y-2">
              {toc.map((item) => (
                <li key={item.text} className="text-sm text-industrial-light">
                  {item.text}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="prose-invert mt-8">
          {post.blocks.map((block, i) => {
            if (block.type === "cta") {
              return <ArticleCta key={i} block={block} locale={locale} dict={dict} />;
            }
            return <BlogBlockView key={i} block={block} locale={locale} />;
          })}
          <BlogInternalLinks post={post} locale={locale} />
        </div>
      </div>
    </article>
  );
}
