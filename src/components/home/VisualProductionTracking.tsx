"use client";

import Link from "next/link";
import Image from "next/image";
import { homeImages } from "@/lib/images";
import { SupplyFlowIcon } from "@/components/cases/SupplyFlowIcon";
import { FadeIn } from "@/components/motion/FadeIn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { restoredCopy } from "@/content/restored-home-copy";
import { russianProcessPages } from "@/content/russian-products";

const PRODUCT_LINKS = [
  { href: "/spc-flooring" as const, key: "spcFlooring" as const },
  { href: "/wall-panels" as const, key: "wallPanels" as const },
  { href: "/oem-service" as const, key: "oemService" as const },
] as const;

/** Each production-tracking step links to OEM, Factory or Contact — not case-study pages. */
const STEP_HREFS = [
  "/oem-service",
  "/oem-service",
  "/factory",
  "/factory",
  "/oem-service",
  "/factory",
  "/contact",
  "/contact",
] as const;
const stepPhotos = [undefined, undefined, homeImages.factoryStrength[0], homeImages.factoryStrength[0], homeImages.factoryStrength[4], homeImages.factoryStrength[1], homeImages.factoryStrength[3]];

function CardTagPills({ tags }: { tags: [string, string, string] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded border border-accent/25 bg-accent/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent/90"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export function VisualProductionTracking() {
  const { locale, dict } = useLocale();
  const p = dict.home.projects;
  const localized = restoredCopy(locale);

  return (
    <section id="production-tracking" className="section-padding bg-industrial-slate/20" aria-labelledby="tracking-heading">
      <div className="mx-auto max-w-7xl">
        <SectionHeader label={localized ? dict.nav.factory : p.label} title={localized?.[1] ?? p.title} description={locale === "en" ? "Agree which samples, production steps, quality checks and loading records to share before the order is confirmed." : localized ? undefined : p.description} centered titleId="tracking-heading" />

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-8">
          {p.items.map((item, i) => (
            <FadeIn key={item.slug} delay={i * 0.06}>
              <Link
                href={localizedPath(locale, STEP_HREFS[i] ?? "/contact")}
                className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5 p-5 shadow-glass transition-all duration-300 hover:border-accent/40 hover:bg-white/10 hover:shadow-industrial md:p-6"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-accent/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden
                />
                {stepPhotos[i] && <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-lg">
                  <Image src={stepPhotos[i]} alt="" fill className="object-cover" sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 23vw" />
                </div>}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-gradient-to-br from-accent/15 to-accent/5 text-accent shadow-[0_0_20px_rgba(234,88,12,0.08)] transition-all group-hover:border-accent/50 group-hover:shadow-[0_0_24px_rgba(234,88,12,0.15)]">
                    <SupplyFlowIcon id={item.icon} className="h-7 w-7" />
                  </div>
                  <span className="text-lg font-bold tabular-nums tracking-tight text-accent md:text-xl">
                    {String(item.step).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-bold leading-snug text-white transition-colors group-hover:text-accent md:text-base lg:text-lg">
                  {locale === "ru" ? russianProcessPages[item.slug]?.title ?? localized?.[3][i] : localized?.[3][i] ?? item.title}
                </h3>
                {!localized && <><CardTagPills tags={item.cardTags} />
                <p className="mt-3 line-clamp-3 flex-1 text-xs leading-relaxed text-industrial-mist sm:text-sm">
                  {item.desc}
                </p></>}
                {locale === "ru" && <p className="mt-3 text-sm leading-relaxed text-industrial-light">{russianProcessPages[item.slug]?.sections[0][1]}</p>}
                <span className="mt-4 inline-flex items-center text-xs font-semibold text-accent sm:text-sm">
                  {localized ? dict.common.learnMore : p.viewFlowDetails} →
                </span>
              </Link>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.15} className="mt-12 text-center">
          <p className="text-sm text-industrial-mist">{localized ? dict.common.products : p.productLinksLabel}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {PRODUCT_LINKS.map(({ href, key }) => (
              <Link
                key={href}
                href={localizedPath(locale, href)}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-accent/40 hover:text-accent"
              >
                {dict.nav[key]}
              </Link>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
