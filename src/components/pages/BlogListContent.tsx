"use client";

import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { PageHero } from "@/components/ui/PageHero";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import type { BlogPost } from "@/content/blog/types";
import { productInterestLabel } from "@/lib/inquiries/product-labels";
import { homeImages } from "@/lib/images";
import { blogArchivePath } from "@/content/blog/pagination";
import { blogPrimaryProduct } from "@/content/blog/buyer-products";

type BlogCard = Pick<BlogPost, "slug" | "title" | "description" | "heroImage" | "imageAlt" | "factoryEditorialDate" | "date" | "productCategory" | "publishSlot" | "inquiryProducts">;

export function BlogListContent({ posts, page = 1, pageCount = 1 }: { posts: BlogCard[]; page?: number; pageCount?: number }) {
  const { locale, dict } = useLocale();

  return (
    <>
      <PageHero
        title={dict.meta.headings.blog}
        subtitle={dict.blog.listSubtitle}
        image={homeImages.factoryStrength[0]}
      />
      <section className="section-padding">
        <nav data-procurement-navigation aria-label={dict.common.products} className="mx-auto mb-10 flex max-w-7xl flex-wrap gap-3">
          {[
            ["/spc-flooring",dict.nav.spcFlooring],
            ["/spc-flooring/specs",dict.meta.pages.spcSpecs],
            ["/lvt-flooring","LVT / LVP"],
            ["/wall-panels",dict.nav.wallPanels],
            ["/oem-service",dict.nav.oemService],
            ["/factory",dict.nav.factory],
            ["/contact#quote-form",dict.common.requestQuote],
          ].map(([path,label])=><Link key={path} href={localizedPath(locale,path)} className="rounded-lg border border-white/15 px-4 py-3 text-sm font-semibold hover:border-accent hover:text-accent">{label}</Link>)}
        </nav>
        {locale === "en" ? (
          <div className="mx-auto mb-10 max-w-7xl rounded-xl border border-accent/20 bg-accent/5 p-6">
            <p className="section-label">B2B Procurement Guide Library</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Flooring and wall-panel buying decisions, explained clearly</h2>
            <p className="mt-3 max-w-3xl text-sm text-industrial-light">Compare specifications, quality checks, samples, OEM packing, accessories and container planning before placing an order.</p>
          </div>
        ) : null}
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2">
          {posts.map((post, i) => (
            <FadeIn key={post.slug} delay={Math.min(i, 4) * 0.08}>
              <Link prefetch={false} href={localizedPath(locale, `/blog/${post.slug}`)} className="group block overflow-hidden rounded-xl border border-white/10 bg-white/5">
                <div className="relative aspect-[16/10]">
                  <Image src={post.heroImage} alt={post.imageAlt ?? post.title} fill className={post.factoryEditorialDate ? "object-contain bg-industrial-dark" : "object-cover transition-transform duration-500 group-hover:scale-105"} sizes="(max-width: 768px) 100vw, 600px" />
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs uppercase tracking-wider text-industrial-mist">{post.date}</p>
                    {post.productCategory ? <span className="rounded bg-accent/10 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent">{productInterestLabel(blogPrimaryProduct(post), locale, dict.contact.quoteForm.products, dict.contact.quoteForm.selectProduct)}</span> : null}
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-white group-hover:text-accent">{post.title}</h2>
                  <p className="mt-3 line-clamp-3 text-sm text-industrial-light">{post.description}</p>
                  <span className="mt-4 inline-block text-sm font-semibold text-accent">{dict.common.learnMore} →</span>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
        {pageCount > 1 && <nav data-blog-pagination aria-label={dict.meta.headings.blog} className="mx-auto mt-10 flex max-w-7xl flex-wrap justify-center gap-3">
          {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => (
            <Link prefetch={false} key={number} href={blogArchivePath(locale, number)} aria-current={number === page ? "page" : undefined}
              className={`flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 ${number === page ? "border-accent bg-accent text-industrial-dark" : "border-white/20 text-white hover:border-accent"}`}>
              {number}
            </Link>
          ))}
        </nav>}
      </section>
    </>
  );
}
