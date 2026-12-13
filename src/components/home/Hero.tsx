"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";
import { manufacturerPosition, manufacturingExperience } from "@/config/manufacturer";
import { localizedPath } from "@/i18n/navigation";
import { homeImages } from "@/lib/images";

const factoryExteriorAlt: Record<string, string> = {
  en: "ESHSIRE factory exterior visual showing the main entrance",
  zh: "ESHSIRE 工厂外观及主入口",
  ru: "Внешний вид завода ESHSIRE и главный въезд",
  es: "Vista exterior y entrada principal de la fábrica ESHSIRE",
  it: "Vista esterna e ingresso principale dello stabilimento ESHSIRE",
  de: "Außenansicht und Haupteingang des ESHSIRE-Werks",
  fr: "Vue extérieure et entrée principale de l’usine ESHSIRE",
  pt: "Vista externa e entrada principal da fábrica ESHSIRE",
  ar: "الواجهة الخارجية والمدخل الرئيسي لمصنع ESHSIRE",
  he: "המראה החיצוני והשער הראשי של מפעל ESHSIRE",
  tr: "ESHSIRE fabrikasının dış görünümü ve ana girişi",
  id: "Tampilan luar dan pintu masuk utama pabrik ESHSIRE",
  ja: "ESHSIRE工場の外観と正面入口",
  ko: "ESHSIRE 공장 외관 및 정문",
  th: "ภาพภายนอกและทางเข้าหลักของโรงงาน ESHSIRE",
  vi: "Hình ảnh bên ngoài và cổng chính nhà máy ESHSIRE",
};

export function Hero() {
  const { locale, dict } = useLocale();

  return (
    <section data-visual-module="hero" className="bg-industrial-dark pt-24 sm:pt-24">
      <div className="mx-auto grid max-w-7xl items-center gap-8 overflow-hidden border-y border-white/10 bg-[#141e2d] md:grid-cols-[0.85fr_1.15fr] xl:rounded-xl xl:border">
        <div className="order-2 flex flex-col justify-center px-6 py-9 sm:px-10 md:order-1 lg:px-14 lg:py-16">
          <p className="section-label">ESHSIRE · B2B</p>
          <h1 className="mt-3 max-w-[15ch] text-3xl font-bold leading-[1.08] sm:text-4xl xl:text-5xl">
            {manufacturerPosition[locale]}
          </h1>
          <p className="mt-5 text-industrial-light">{manufacturingExperience[locale]}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={localizedPath(locale, "/factory")}
              className="rounded bg-accent px-4 py-3 text-sm font-bold text-industrial-dark transition-colors hover:bg-white"
            >
              {dict.nav.factory}
            </Link>
            <Link
              href={localizedPath(locale, "/contact") + "#quote-form"}
              className="rounded border border-white/25 px-4 py-3 text-sm font-bold transition-colors hover:border-accent hover:text-accent"
            >
              {dict.common.requestQuote}
            </Link>
          </div>
        </div>

        <figure
          className="relative order-1 aspect-[1.55/1] min-w-0 overflow-hidden bg-industrial-slate md:order-2"
          aria-label={factoryExteriorAlt[locale]}
        >
          <Image
            data-factory-hero
            src={homeImages.factoryExterior}
            alt={factoryExteriorAlt[locale]}
            fill
            priority
            sizes="(max-width: 767px) 180vw, 1296px"
            style={{
              width: "180%",
              height: "auto",
              left: "auto",
              right: 0,
              top: "-4%",
              objectFit: "cover",
              objectPosition: "right top",
            }}
          />
        </figure>
      </div>
    </section>
  );
}
