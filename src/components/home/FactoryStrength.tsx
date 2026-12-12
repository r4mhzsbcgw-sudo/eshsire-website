"use client";

import Link from "next/link";
import { useState } from "react";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ClickableImageCard, ImageLightbox } from "@/components/ui/ImageLightbox";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { homeImages } from "@/lib/images";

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
          <Link
            href={localizedPath(locale, "/factory")}
            className="text-sm font-semibold text-accent hover:underline"
          >
            {dict.nav.factory} <span className="inline-block rtl:rotate-180" aria-hidden>→</span>
          </Link>
        </div>
        <div className="mt-16 grid-desktop-3 gap-4">
          {f.items.map((title, i) => (
            <FadeIn key={title} delay={i * 0.08}>
                <ClickableImageCard
                  src={images[i]}
                  alt={title}
                  title={title}
                  expandHint={dict.gallery.expandHint}
                  imageClassName={(i === 1 || i === 4 ? "object-contain " : "object-cover ") + "transition-transform duration-700 group-hover:scale-[1.02]"}
                  onOpen={() => setPreview({ src: images[i], alt: title })}
                />
            </FadeIn>
          ))}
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
