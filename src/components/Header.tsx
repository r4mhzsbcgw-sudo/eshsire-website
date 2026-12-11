"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function Header() {
  const { locale, dict } = useLocale();
  const pathname = usePathname();
  const products = useRef<HTMLDetailsElement>(null);
  const mobile = useRef<HTMLDetailsElement>(null);
  const reviewed = locale === "en" || locale === "ru";
  const ru = locale === "ru";
  const productLinks = [
    ["/spc-flooring", dict.nav.spcFlooring],
    ...(reviewed ? [["/lvt-flooring", ru ? "Плитка LVT" : "LVT flooring"]] : []),
    ["/wall-panels", dict.nav.wallPanels],
    ...(reviewed ? [["/products/pvc-ceiling-panels", ru ? "Потолки ПВХ" : "PVC ceilings"]] : []),
    ["/accessories", dict.nav.accessories],
  ];
  const links = [
    ["/factory", dict.nav.factory],
    ["/oem-service", reviewed ? "OEM / ODM" : dict.nav.oemService],
    ["/about", dict.nav.about],
    ["/blog", dict.nav.blog],
  ];

  function renderLink([path, label]: string[]) {
    const href = localizedPath(locale, path);
    return <Link href={href} key={href} aria-current={pathname === href ? "page" : undefined}
      onClick={() => {
        if (products.current) products.current.open = false;
        if (mobile.current) mobile.current.open = false;
      }}>{label}</Link>;
  }

  const quote = reviewed ? (ru ? "Запросить цену" : "Request a quote") : dict.nav.getCatalog;
  const contact = localizedPath(locale, "/contact") + "#quote-form";
  const productsLabel = reviewed ? (ru ? "Продукция" : "Products") : dict.nav.spcFlooring;
  const menuLabel = ru ? "Меню" : "Menu";

  return <header className="brand-header" onKeyDown={event => {
    if (event.key !== "Escape") return;
    const opened = mobile.current?.open ? mobile.current : products.current?.open ? products.current : null;
    if (opened) {
      opened.open = false;
      opened.querySelector("summary")?.focus();
    }
  }}>
    <div className="brand-wrap brand-header__inner">
      <Link href={localizedPath(locale, "/")} className="brand-wordmark">ESHSIRE<span>.</span></Link>
      <nav className="brand-header__desktop" aria-label={menuLabel}>
        <details ref={products} className="brand-nav-dropdown">
          <summary>{productsLabel} <span aria-hidden="true">⌄</span></summary>
          <div className="brand-nav-dropdown__links">{productLinks.map(renderLink)}</div>
        </details>
        {links.map(renderLink)}
      </nav>
      <div className="brand-header__actions">
        <LanguageSwitcher />
        <Link href={contact} className="brand-header__quote">{quote}<span aria-hidden="true">↗</span></Link>
        <details ref={mobile} className="brand-header__mobile">
          <summary aria-label={menuLabel}><span aria-hidden="true" className="brand-menu-icon" /><span>{menuLabel}</span></summary>
          <nav aria-label={menuLabel}>
            <div className="brand-mobile-products">{productLinks.map(renderLink)}</div>
            <div>{links.map(renderLink)}</div>
            <Link href={contact} className="brand-header__quote" onClick={() => { if (mobile.current) mobile.current.open = false; }}>{quote} ↗</Link>
          </nav>
        </details>
      </div>
    </div>
  </header>;
}
