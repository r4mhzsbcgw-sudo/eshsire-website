"use client";
import { useLocale } from "@/context/LocaleContext";
import { factoryVideoSrc, homeImages } from "@/lib/images";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function FactoryVideo() {
  const { dict }=useLocale();
  const v=dict.home.video;
  return <section data-visual-module="factory-video" className="section-padding bg-industrial-slate/25">
    <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[0.75fr_1.25fr]">
      <SectionHeader label={v.label} title={v.title} description={v.description}/>
      <video className="aspect-video w-full rounded-xl border border-white/15 bg-slate-950" controls playsInline preload="none" aria-label={v.title} poster={homeImages.factoryStrength[0]} src={factoryVideoSrc}/>
    </div>
  </section>;
}
