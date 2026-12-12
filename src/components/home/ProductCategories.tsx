"use client";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { localizedRange } from "@/content/product-range";
import { SectionHeader } from "@/components/ui/SectionHeader";

// Abstract material marks, not product diagrams, specifications or photographs.
const marks = {
  lvt: "M11 40 42 22l43 23-31 18z M11 50l43 23 31-18 M11 60l43 23 31-18",
  bamboo: "M19 18v61m15-61v61m15-61v61m15-61v61m15-61v61M14 30l71-12M14 79l71-12",
  carbon: "M16 37 48 18l32 19v29L48 85 16 66z M16 37l32 19 32-19M48 56v29m0-67v19l32 29M48 37 16 66",
};

export function ProductCategories() {
  const { locale, dict } = useLocale();
  const p=dict.home.products;
  return <section id="product-categories" data-visual-module="products" className="section-padding scroll-mt-28 bg-industrial-slate/30">
    <div className="mx-auto max-w-7xl">
      <SectionHeader label={p.label} title={p.title} centered/>
      <div className="mt-10 grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {localizedRange(locale).map(({key,path,label,image})=><Link key={key} data-product-category={key} href={localizedPath(locale,path)} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/15 bg-industrial-dark transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          {image ? <div className="relative h-48 bg-slate-900 sm:h-56"><Image src={image} alt="" fill className={key==="pvc"||key==="wpc"?"bg-white object-contain":"object-cover"} sizes="(max-width:639px) 100vw,(max-width:1023px) 50vw, 25vw"/></div>
          : <div data-category-illustration aria-hidden className="grid h-48 place-items-center bg-gradient-to-br from-slate-700 to-slate-950 text-accent sm:h-56"><svg viewBox="0 0 96 96" className="h-28 w-28 transition-transform group-hover:scale-105" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={marks[key as keyof typeof marks]}/></svg></div>}
          <div className="flex flex-1 flex-col justify-between gap-4 p-5"><h3 className="break-words text-lg font-bold">{label}</h3><span className="text-sm font-semibold text-accent">{dict.common.learnMore} <span className="inline-block rtl:rotate-180" aria-hidden>→</span></span></div>
        </Link>)}
      </div>
    </div>
  </section>;
}
