"use client";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { localizedHomepageRange } from "@/content/product-range";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function ProductCategories() {
  const { locale, dict } = useLocale();
  const p = dict.home.products;
  return (
    <section id="product-categories" data-visual-module="products" className="section-padding scroll-mt-28 bg-industrial-slate/30">
      <div className="mx-auto max-w-7xl">
        <SectionHeader label={p.label} title={p.title} centered />
        <div className="mt-10 grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {localizedHomepageRange(locale).map(({ key, path, label, image }) => (
            <Link
              key={key}
              data-product-category={key}
              href={localizedPath(locale, path)}
              className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/15 bg-industrial-dark transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {image && (
                <div className="relative h-48 bg-slate-900 sm:h-56">
                  <Image
                    src={image}
                    alt={label}
                    fill
                    className={key === "pvc" || key === "wpc" ? "bg-white object-contain" : "object-cover"}
                    sizes="(max-width:639px) 100vw,(max-width:1023px) 50vw, 33vw"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <h3 className="break-words text-lg font-bold">{label}</h3>
                <span className="text-sm font-semibold text-accent">
                  {dict.common.learnMore} <span className="inline-block rtl:rotate-180" aria-hidden>→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
