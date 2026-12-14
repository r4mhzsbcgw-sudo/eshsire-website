"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { navHrefs } from "@/lib/config";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { navigationLabels } from "@/i18n/navigation-labels";

export function Header() {
  const { locale, dict } = useLocale();
  const pathname = usePathname();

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

  if (locale === "ru") {
    const links = [
      ["/ru/spc-flooring", "SPC"], ["/ru/lvt-flooring", "LVT"],
      ["/ru#product-categories", dict.common.products], ["/ru/factory", "Завод"],
      ["/ru/blog", "Блог"], ["/ru/contact#quote-form", "Запросить цену"],
    ];
    return <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-industrial-dark/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-8">
        <Link href="/ru" className="shrink-0 text-xl font-bold tracking-wide text-white">ESHSIRE</Link>
        <nav aria-label="Разделы сайта" className="hidden flex-wrap items-center gap-3 md:flex">
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="px-1 py-2 text-sm hover:text-accent">{label}</Link>)}
        </nav>
        <LanguageSwitcher />
      </div>
      <nav aria-label="Разделы сайта" className="flex flex-wrap items-center justify-center gap-x-3 px-2 pb-2 md:hidden">
        {links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="py-1 text-xs hover:text-accent">{label}</Link>)}
      </nav>
    </header>;
  }

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-industrial-dark/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-4 md:px-12 lg:px-16">
        <Link href={localizedPath(locale, "/")} className="group shrink-0">
          <span className="text-xl font-bold tracking-wide text-white">ESHSIRE</span>
          <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.25em] text-industrial-light group-hover:text-accent">
            Group
          </span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex">
          <Link href={localizedPath(locale, "/#product-categories")} className="shrink-0 px-2.5 py-2 text-sm hover:text-accent">{dict.common.products}</Link>
          {navHrefs.map((link) => {
            const href = localizedPath(locale, link.href);
            const active = pathname === href || (link.href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={link.href}
                href={href}
                className={`shrink-0 whitespace-nowrap px-2.5 py-2 text-xs font-medium transition-colors md:px-3 md:text-sm ${
                  active ? "text-accent" : "text-industrial-light hover:text-white"
                }`}
              >
                {navLabels[link.key]}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <LanguageSwitcher />
          <details className="lg:hidden">
            <summary aria-label={navigationLabels(locale).site} className="ms-2 flex min-h-10 min-w-10 cursor-pointer list-none items-center justify-center rounded border border-white/20 text-white [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 5h14M3 10h14M3 15h14" />
              </svg>
            </summary>
            <nav aria-label={navigationLabels(locale).site} className="absolute inset-x-0 top-full grid max-h-[65vh] grid-cols-2 gap-2 overflow-y-auto border-b border-white/10 bg-industrial-dark p-4">
              <Link href={localizedPath(locale, "/#product-categories")} onClick={event => event.currentTarget.closest("details")?.removeAttribute("open")} className="rounded border border-white/10 px-3 py-3 text-sm hover:text-accent">{dict.common.products}</Link>
              {navHrefs.map(({ href, key }) => {
                const target = localizedPath(locale, href);
                return <Link key={key} href={target} aria-current={pathname === target ? "page" : undefined}
                  onClick={event => event.currentTarget.closest("details")?.removeAttribute("open")}
                  className="rounded border border-white/10 px-3 py-3 text-sm text-white hover:border-accent hover:text-accent">{navLabels[key]}</Link>;
              })}
            </nav>
          </details>
          <Link
            href={localizedPath(locale, "/contact")}
            className="hidden whitespace-nowrap border border-accent bg-accent/10 px-3 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-industrial-dark sm:inline-flex md:px-4 md:text-sm"
          >
            {dict.nav.getCatalog}
          </Link>
        </div>
      </div>
    </header>
  );
}
