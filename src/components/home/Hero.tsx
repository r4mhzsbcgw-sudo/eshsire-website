"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";
import { manufacturerPosition, manufacturingExperience } from "@/config/manufacturer";
import { localizedPath } from "@/i18n/navigation";
import { homeImages } from "@/lib/images";

const photoIndexes = [0, 1, 2, 3];

export function Hero() {
  const { locale, dict } = useLocale();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const images = homeImages.factoryStrength;
  const show = (step: number) => setIndex(i => (i + step + photoIndexes.length) % photoIndexes.length);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % photoIndexes.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused]);
  const photoIndex = photoIndexes[index];
  const label = dict.home.factory.items[photoIndex];
  return (
    <section data-visual-module="hero" className="bg-industrial-dark pt-24 sm:pt-24">
      <div className="mx-auto grid max-w-7xl overflow-hidden border-y border-white/10 bg-[#141e2d] md:grid-cols-[0.85fr_1.15fr] xl:rounded-xl xl:border">
        <div className="order-2 flex flex-col justify-center px-6 py-9 sm:px-10 md:order-1 lg:px-14 lg:py-16">
          <p className="section-label">ESHSIRE · B2B</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl xl:text-5xl">{manufacturerPosition[locale]}</h1>
          <p className="mt-5 text-industrial-light">{manufacturingExperience[locale]}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={localizedPath(locale,"/factory")} className="rounded bg-accent px-4 py-3 text-sm font-bold text-industrial-dark hover:bg-white">{dict.nav.factory}</Link>
            <Link href={localizedPath(locale,"/contact")+"#quote-form"} className="rounded border border-white/25 px-4 py-3 text-sm font-bold hover:border-accent">{dict.common.requestQuote}</Link>
          </div>
        </div>
        <figure className="relative order-1 min-h-[15rem] overflow-hidden bg-industrial-slate md:order-2 md:min-h-[29rem] lg:min-h-[34rem]"
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
          onTouchStart={event => {touch.current=event.touches[0]?.clientX??null;setPaused(true)}}
          onTouchEnd={event => {const diff=(event.changedTouches[0]?.clientX??0)-(touch.current??0);if(touch.current!==null && Math.abs(diff)>40)show(diff<0?1:-1);touch.current=null;setPaused(false)}}
          onTouchCancel={() => {touch.current=null;setPaused(false)}}>
          <Image data-factory-hero src={images[photoIndex]} alt={label} fill priority={index===0}
            sizes="(max-width: 767px) 100vw, 720px" className="object-cover"/>
          <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-slate-950/80 px-3 py-2 text-sm text-white sm:px-5">
            <span>{label}</span>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={()=>show(-1)} aria-label={dict.home.factory.items[photoIndexes[(index+3)%4]]} className="min-h-10 min-w-10 rounded border border-white/30 hover:bg-white/20">‹</button>
              <span aria-hidden>{index+1} / {photoIndexes.length}</span>
              <button type="button" onClick={()=>show(1)} aria-label={dict.home.factory.items[photoIndexes[(index+1)%4]]} className="min-h-10 min-w-10 rounded border border-white/30 hover:bg-white/20">›</button>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
