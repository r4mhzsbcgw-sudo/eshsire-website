"use client";

import Link from "next/link";
import { useState } from "react";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ClickableImageCard, ImageLightbox } from "@/components/ui/ImageLightbox";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { homeImages } from "@/lib/images";

const FACTORY_GALLERY_INDEXES = [0, 1, 2, 3] as const;

export function FactoryStrength() {
  const { locale, dict } = useLocale();
  const f = dict.home.factory;
  const images = homeImages.factoryStrength;
  const [preview, setPreview] = useState<{ src: string; alt: string } | null>(null);

  return (
    <section id="factory-gallery" data-visual-module="factory-gallery" className="section-padding scroll-mt-28 bg-industrial-dark">
      <div className="mx-auto max-w-7xl">
        <SectionHeader label={f.label} title={f.title} description={f.description} centered />
        <div className="mt-6 text-center">
          <Link href={localizedPath(locale, "/factory")} className="text-sm font-semibold text-accent hover:underline">
            {dict.nav.factory} <span className="inline-block rtl:rotate-180" aria-hidden>→</span>
          </Link>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {FACTORY_GALLERY_INDEXES.map((imageIndex, cardIndex) => {
            const title = f.items[imageIndex];
            const src = images[imageIndex];
            return (
              <FadeIn key={title} delay={cardIndex * 0.08}>
                <ClickableImageCard
                  src={src}
                  alt={title}
                  title={title}
                  expandHint={dict.gallery.expandHint}
                  imageClassName="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  onOpen={() => setPreview({ src, alt: title })}
                />
              </FadeIn>
            );
          })}
        </div>
      </div>

      <ImageLightbox
        open={preview !== null}
        onClose={() => setPreview(null)}
        src={preview?.src ?? ""}
        alt={preview?.alt ?? ""}
        closeLabel={dict.gallery.close}
      />
    </section>
  );
}
