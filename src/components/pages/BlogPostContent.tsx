"use client";

import Image from "next/image";
import { productInterestLabel } from "@/lib/inquiries/product-labels";
import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { useLocale } from "@/context/LocaleContext";
import type { Locale } from "@/i18n/locales";
import { localizedPath } from "@/i18n/navigation";
import { getSalesEmailUrl, siteConfig } from "@/lib/config";
import { getBlogProcurementLabels } from "@/content/blog/b2b-blocks";
import type { BlogBlock, BlogPost } from "@/content/blog/types";
import { blogBuyerProducts, blogPrimaryProduct, blogProductPath, blogQuotePath, type BlogBuyerProduct } from "@/content/blog/buyer-products";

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
    case "process-diagram":
      return <figure className="mt-8 rounded-xl border border-accent/30 bg-white/5 p-5" data-editorial-evidence-diagram>
        <h3 className="text-lg font-semibold text-white">{block.title}</h3>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {block.steps.map((step,index)=><li key={step.label} className="rounded-lg border border-white/10 p-4">
            <span className="text-xs font-semibold text-accent" aria-hidden>{index+1} →</span>
            <p className="mt-1 font-semibold text-white">{step.label}</p><p className="mt-2 text-sm leading-relaxed text-industrial-light">{step.detail}</p>
          </li>)}
        </ol><figcaption className="mt-4 text-xs leading-relaxed text-industrial-light">{block.caption}</figcaption>
      </figure>;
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
  slug,
  product,
  block,
  locale,
  dict,
}: {
  slug: string;
  product?: BlogBuyerProduct;
  block: Extract<BlogBlock, { type: "cta" }>;
  locale: Locale;
  dict: ReturnType<typeof useLocale>["dict"];
}) {
  const title = block.title ?? dict.blog.ctaTitle;
  const text = block.text ?? dict.blog.ctaDesc;
  const quoteHref = localizedPath(locale, blogQuotePath(slug, product));

  if (block.variant === "b2b-procurement") {
    const labels = getBlogProcurementLabels(locale);
    return (
      <div className="mt-12 rounded-xl border border-accent/30 bg-accent/5 p-8 text-center">
        <h2 className="text-xl font-bold text-white md:text-2xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-industrial-light md:text-base">{text}</p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
          <Link
            href={quoteHref}
            className="inline-block border border-accent bg-accent px-6 py-3 text-sm font-semibold text-industrial-dark hover:bg-white"
          >
            {labels.requestPriceList}
          </Link>
          <a
            href={getSalesEmailUrl(`${productInterestLabel(product, locale, dict.contact.quoteForm.products, dict.common.products)} quotation`)}
            className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
          >
            {labels.containerQuotation}
          </a>
          <Link
            href={quoteHref}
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
            href={`mailto:${siteConfig.email}`}
            className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
          >
            {dict.blog.emailUs}
          </a>
          <Link
            href={quoteHref}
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
          href={getSalesEmailUrl()}
          className="inline-block border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-accent hover:text-accent"
        >
          {dict.blog.emailUs}
        </a>
      </div>
    </div>
  );
}

type Suggestion = Pick<BlogPost, "slug" | "title">;
function BlogInternalLinks({ post, locale, suggestions }: { post: BlogPost; locale: Locale; suggestions: Suggestion[] }) {
  const { dict } = useLocale();
  const product = blogPrimaryProduct(post);
  const productLabel = productInterestLabel(product, locale, dict.contact.quoteForm.products, dict.common.products);
  const reading = suggestions.map(item => <Link key={item.slug} href={localizedPath(locale, "/blog/" + item.slug)}>{item.title}</Link>);
  if (post.factoryEditorialDate && locale !== "en" && (locale === "zh" || locale === "ru" || locale === "ar")) {
    const captions = {
      zh: ["全部博客", "查看产品与工厂资料", "向工厂询价与索样"],
      ru: ["Все статьи", "Продукция и информация о производстве", "Запросить образцы и цены"],
      ar: ["كل المقالات", "معلومات عن المنتجات والمصنع", "طلب العينات وعرض السعر"],
    }[locale];
    return <aside className="mt-12 flex flex-wrap gap-5 border-t border-white/10 pt-8 text-accent">
      <Link href={localizedPath(locale, "/blog")}>{captions[0]}</Link>
      {product && <Link href={localizedPath(locale, blogProductPath(product))}>{captions[1]}</Link>}
      <Link href={localizedPath(locale, blogQuotePath(post.slug, product))}>{captions[2]}</Link>
      {reading}
    </aside>;
  }
  if (locale === "zh" || locale === "es" || locale === "ar" || locale === "fr") {
    const [library, , request] = {
      zh: ["全部采购指南", "查看 SPC 规格", "申请样品与报价"],
      es: ["Guías de compra", "Ficha de SPC", "Solicitar muestras y precios"],
      fr: ["Guides d’achat", "Caractéristiques du SPC", "Demander des échantillons et un devis"],
      ar: ["أدلة الشراء", "مواصفات أرضيات SPC", "طلب عينات وعرض سعر"],
    }[locale];
    return <aside className="mt-12 flex flex-wrap gap-5 border-t border-white/10 pt-8 text-accent">
      <Link href={localizedPath(locale, "/blog")}>{library}</Link>
      {product && <Link href={localizedPath(locale, blogProductPath(product))}>{productLabel}</Link>}
      <Link href={localizedPath(locale, blogQuotePath(post.slug, product))}>{request}</Link>
      {reading}
    </aside>;
  }
  if (locale === "ru") {
    return (
      <aside className="mt-12 border-t border-white/10 pt-8">
        <h2 className="text-xl font-bold text-white">Полезные страницы</h2>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-accent">
          {reading}
          <Link href="/ru/blog">Все статьи о закупках</Link>
          <Link href={localizedPath("ru", blogQuotePath(post.slug, product))}>Запросить образцы и расчёт</Link>
          <Link href="/ru/wall-panels">Стеновые панели</Link>
          <Link href="/ru/lvt-flooring">Плитка LVT</Link>
          <Link href="/ru/spc-flooring/specs">Характеристики SPC</Link>
          <Link href="/ru/spc-flooring">Замковые покрытия SPC</Link>
          <Link href="/ru/spc-flooring-for-distributors">Каталог и условия оптовых поставок</Link>
        </div>
      </aside>
    );
  }

  const labels: Record<string, string> = {
    "/spc-flooring": "SPC flooring", "/spc-flooring/specs": "SPC specifications",
    "/spc-flooring-for-distributors": "Wholesale SPC supply",
    "/spc-flooring-oem-manufacturer": "Private-label SPC flooring",
    "/contact?product=spc-flooring#quote-form": "Request SPC samples and a quote",
    "/wall-panels": "Wall panel collections", "/wall-panel-supplier-china": "Wall panel sourcing",
    "/lvt-flooring": "LVT product options", "/accessories": "Trims and accessories",
    "/oem-service": "Private label packaging", "/contact": "Request pricing and samples",
    "/factory": "Factory and quality checks", "/spc-flooring-container-loading": "Container loading",
    "/mixed-container-spc-flooring-wall-panels": "Combined shipments",
    "/applications/hospitality-commercial-flooring": "Hotel and commercial flooring supply",
    "/applications/interior-wall-panel-solutions": "Interior wall-panel project planning",
    "/applications/office-retail-flooring-supply": "Office and retail flooring supply",
    "/contact?product=wall-panels#quote-form": "Request wall-panel samples and a quote",
    "/contact?product=pvc-ceiling#quote-form": "Discuss a PVC ceiling requirement",
    "/contact#quote-form": "Request pricing and samples",
  };
  const related = suggestions.map(item => ({ slug: item.slug, label: item.title }));
  const productLinks = post.internalLinks?.length
    ? [...new Set(post.internalLinks.map(href => href.replace(/^\/(en|zh|es|ru|fr|ar)(?=\/)/, "")))].map(href => ({href, label: labels[href] ?? href}))
    : [
        ...(product ? [{ href: blogProductPath(product), label: productLabel }] : []),
        { href: "/about", label: "About the ESHSIRE factory" },
        { href: "/contact", label: "Contact ESHSIRE for samples and pricing" },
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

      {related.length > 0 && <h2 className="mt-8 text-xl font-bold text-white">Related articles</h2>}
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

export function BlogPostContent({ post, suggestions = [] }: { post: BlogPost; suggestions?: Suggestion[] }) {
  const { locale, dict } = useLocale();
  const contentsLabel = locale === "ru" ? "Содержание" : locale === "zh" ? "目录" : locale === "es" ? "Contenido" : locale === "fr" ? "Sommaire" : locale === "ar" ? "المحتويات" : "Table of contents";
  const toc = post.blocks.filter((block): block is Extract<BlogBlock, { type: "h2" }> => block.type === "h2");

  return (
    <article className="section-padding">
      <div className="mx-auto max-w-3xl">
        <FadeIn>
          <p className="section-label">{dict.blog.label}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl lg:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-sm text-industrial-mist">
            {post.date} | {post.author ?? "Eshsire Group"} | {post.readMinutes} {dict.blog.readTimeUnit}
          </p>
          {post.productCategory && (
            <span data-article-product-badge className="mt-4 inline-flex rounded border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
              {blogBuyerProducts(post).map(product=>productInterestLabel(product,locale,dict.contact.quoteForm.products,dict.common.products)).join(" / ") || dict.common.products}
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
              className={post.factoryEditorialDate ? "object-contain bg-industrial-dark" : "object-cover"}
              priority
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>
        )}

        {!post.hideTopHero && post.heroCaption && <p data-editorial-image-caption className="mt-3 text-xs leading-relaxed text-industrial-light">{post.heroCaption}</p>}
        {toc.length > 0 && (
          <nav className="mt-8 rounded-xl border border-white/10 bg-white/5 p-5" aria-label={contentsLabel}>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">{contentsLabel}</h2>
            <ol className="mt-3 space-y-2">
              {toc.map((item) => (
                <li key={item.text} className="text-sm text-industrial-light">
                  <a href={`#section-${post.blocks.indexOf(item)}`}>{item.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="prose-invert mt-8">
          {post.blocks.map((block, i) => {
            if (block.type === "h2") return <h2 key={i} id={`section-${i}`} className="mt-10 scroll-mt-32 text-2xl font-bold text-white md:text-3xl">{block.text}</h2>;
            if (block.type === "cta") {
              return <ArticleCta slug={post.slug} product={blogPrimaryProduct(post)} key={i} block={block} locale={locale} dict={dict} />;
            }
            return <BlogBlockView key={i} block={block} locale={locale} />;
          })}
          <div className="mt-8 flex flex-wrap gap-5 text-accent">
            <a href={siteConfig.whatsappUrl} data-contact-location="blog" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href={getSalesEmailUrl()} data-contact-location="blog">{siteConfig.email}</a>
          </div>
          <nav data-article-procurement aria-label={dict.common.products} className="mt-10 grid gap-3">
            {blogBuyerProducts(post).map(product => {
              const label = productInterestLabel(product, locale, dict.contact.quoteForm.products, dict.contact.quoteForm.selectProduct);
              return <div key={product} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-4">
                <Link href={localizedPath(locale, blogProductPath(product))} className="font-semibold text-white hover:text-accent">{label}</Link>
                <Link href={localizedPath(locale, blogQuotePath(post.slug, product))} className="font-semibold text-accent hover:underline">{dict.common.requestQuote} · {label}</Link>
              </div>;
            })}
          </nav>
          <BlogInternalLinks post={post} locale={locale} suggestions={suggestions} />
        </div>
      </div>
    </article>
  );
}
