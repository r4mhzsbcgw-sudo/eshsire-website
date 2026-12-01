"use client";

import Link from "next/link";
import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ImageGallery } from "@/components/ui/ImageGallery";
import { FadeIn } from "@/components/motion/FadeIn";
import { Button } from "@/components/ui/Button";
import { ContactCTA } from "@/components/home/ContactCTA";
import { ProductFaqSection } from "@/components/seo/ProductFaq";
import { RelatedLinks } from "@/components/ui/RelatedLinks";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { spcFlooringImages } from "@/lib/images";
import { EnglishSpcConversionSection } from "./EnglishConversionBlocks";

export function SpcFlooringContent() {
  const { locale, dict } = useLocale();
  const d = dict.spcFlooring;
  const isEnglish = locale === "en";
  const applicationImages = spcFlooringImages.applications;
  const productDescription = isEnglish
    ? "Eshsire is an SPC flooring manufacturer in China serving importers, distributors and project buyers. As a wholesale SPC flooring supplier, we provide waterproof SPC flooring in 4mm, 5mm and 6mm options with OEM packaging, factory quality inspection and export support."
    : d.productDesc;

  const galleryItems = spcFlooringImages.gallery.map((src, i) => ({
    src,
    alt: `${d.galleryTitle} ${i + 1}`,
  }));

  return (
    <>
      <PageHero title={dict.meta.headings.spcFlooring} subtitle={d.heroSubtitle} image={spcFlooringImages.hero} />
      <section className="section-padding">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <FadeIn>
            <SectionHeader label={d.productLabel} title={d.productTitle} description={productDescription} />
            <ul className="mt-8 grid grid-cols-2 gap-3">
              {d.specs.map((s) => (
                <li key={s} className="flex items-center gap-2 text-sm text-industrial-light">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {s}
                </li>
              ))}
            </ul>
            <Button href={localizedPath(locale, "/contact")} variant="primary" className="mt-8">
              {dict.common.requestCatalog}
            </Button>
            <Link href={localizedPath(locale, "/spc-flooring/specs")} className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">
              {dict.meta.pages.spcSpecs} →
            </Link>
            {locale === "ru" && (
              <div className="mt-4">
                <Link href="/ru/spc-flooring-for-distributors" className="font-semibold text-accent hover:underline">
                  Условия оптовой поставки для дистрибьюторов →
                </Link>
              </div>
            )}
            {isEnglish ? (
              <nav aria-label="SPC flooring buyer resources" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <Link href="/en/spc-flooring/specs" className="font-semibold text-accent hover:underline">
                  SPC flooring specs
                </Link>
                <Link href="/en/blog/spc-flooring-wear-layer-guide" className="font-semibold text-accent hover:underline">
                  SPC wear layer guide
                </Link>
                <Link href="/en/contact" className="font-semibold text-accent hover:underline">
                  Contact our SPC flooring factory
                </Link>
                <Link href="/en/oem-service" className="font-semibold text-accent hover:underline">
                  OEM packaging service
                </Link>
              </nav>
            ) : null}
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/10">
              <Image src={spcFlooringImages.featured} alt={d.productTitle} title={d.productTitle} fill className="object-cover" sizes="50vw" />
            </div>
          </FadeIn>
        </div>
      </section>

      <ImageGallery
        label={d.galleryLabel}
        title={d.galleryTitle}
        description={d.galleryDesc}
        images={galleryItems}
        closeLabel={dict.gallery.close}
        expandHint={dict.gallery.expandHint}
      />
      <EnglishSpcConversionSection />

      <section className="section-padding bg-industrial-slate/30">
        <div className="mx-auto max-w-7xl">
          <SectionHeader label={d.applicationsLabel} title={d.applicationsTitle} centered />
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {d.applications.map((title, i) => (
              <FadeIn key={title} delay={i * 0.08}>
                <div className="group glass-card-hover overflow-hidden">
                  <div className="relative aspect-[4/3]">
                    <Image
                      src={applicationImages[i] ?? applicationImages[0]}
                      alt={title}
                      title={title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 400px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-industrial-dark via-industrial-dark/40 to-transparent" />
                    <h3 className="absolute inset-x-0 bottom-0 p-4 text-sm font-bold uppercase tracking-wider text-white">
                      {title}
                    </h3>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
      <ProductFaqSection faq={dict.spcFlooring.faq} />
      <RelatedLinks excludePath="/spc-flooring" />
      <ContactCTA />
    </>
  );
}
