"use client";

import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { LanguageLinks } from "@/components/LanguageSwitcher";
import { navHrefs, siteConfig } from "@/lib/config";
import { manufacturerPosition, manufacturingExperience } from "@/config/manufacturer";
import { localizedRange } from "@/content/product-range";
import { navigationLabels } from "@/i18n/navigation-labels";

export function Footer() {
  const { locale, dict } = useLocale();
  const isRussian = locale === "ru";
  const year = new Date().getFullYear();
  const quickLinks = navHrefs.filter((l) => l.href !== "/");

  const productLinks = localizedRange(locale);

  const resourceLinks = [
    { href: "/blog" as const, label: dict.nav.blog },
    { href: "/faq" as const, label: dict.nav.faq },
    { href: "/certifications" as const, label: dict.nav.certifications },
    { href: "/spc-flooring/specs" as const, label: dict.meta.pages.spcSpecs },
    { href: "/factory" as const, label: dict.nav.factory },
    { href: "/oem-service" as const, label: dict.nav.oemService },
    ...(isRussian ? [{ href: "/privacy", label: "Обработка данных" }] : []),
  ];

  const navLabels: Record<(typeof navHrefs)[number]["key"], string> = {
    home: dict.nav.home,
    spcFlooring: dict.nav.spcFlooring,
    wallPanels: dict.nav.wallPanels,
    accessories: dict.nav.accessories,
    factory: dict.nav.factory,
    oemService: dict.nav.oemService,
    about: dict.nav.about,
    contact: dict.nav.contact,
  };

  return (
    <footer className="border-t border-white/10 bg-industrial-dark">
      <div className="section-padding mx-auto max-w-7xl pb-8 pt-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 lg:gap-8">
          <div>
            <p className="text-2xl font-bold tracking-wide">ESHSIRE</p>
            {!isRussian && <p className="text-sm text-industrial-light">Group</p>}
            <p data-manufacturer-position className="mt-4 text-sm leading-relaxed text-industrial-light">
              {manufacturerPosition[locale]}
            </p>
            <p data-manufacturing-experience className="mt-1 text-sm text-industrial-light">
              {manufacturingExperience[locale]}
            </p>
            <div className="mt-6 flex gap-4">
              <a href={`mailto:${siteConfig.email}`} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 transition-colors hover:border-accent hover:text-accent" aria-label={dict.common.email}>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
              </a>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{dict.common.quickLinks}</h3>
            <ul className="mt-4 space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={localizedPath(locale, link.href)} className="text-sm text-industrial-light transition-colors hover:text-accent">
                    {navLabels[link.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{dict.common.products}</h3>
            <ul className="mt-4 space-y-2 text-sm text-industrial-light">
              {productLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    href={localizedPath(locale, item.path)}
                    className="transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{dict.common.resources}</h3>
            <ul className="mt-4 space-y-2">
              {resourceLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={localizedPath(locale, link.href)} className="text-sm text-industrial-light transition-colors hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{dict.common.contactTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-industrial-light">
              <li><span className="text-white">{dict.common.contactPerson}:</span> {siteConfig.contactPerson}</li>
              <li><a href={`mailto:${siteConfig.email}`} className="hover:text-accent">{siteConfig.email}</a></li>
              <li><a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" data-contact-location="footer" className="inline-block py-2 text-accent hover:underline">WhatsApp · <bdi dir="ltr">{siteConfig.whatsappDisplay}</bdi></a></li>
              <li>
                  <Link href={localizedPath(locale, "/contact") + "#quote-form"} className="font-semibold text-accent hover:underline">
                    {dict.common.requestQuote}
                  </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="industrial-divider mt-12" />
        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-industrial-mist">
            {navigationLabels(locale).language}
          </p>
          <LanguageLinks />
        </div>
        <p className="mt-4 text-center text-xs text-industrial-mist">
          © {year} {isRussian ? "ESHSIRE" : siteConfig.name}. {dict.footer.copyright}
          {!isRussian && ` | ${dict.footer.seoLine}`}
        </p>
      </div>
    </footer>
  );
}
