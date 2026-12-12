import Link from "next/link";
import { getDictionarySync } from "@/i18n/get-dictionary";
import { localizedPath } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getWhatsAppUrl, siteConfig } from "@/lib/config";

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionarySync(locale);
  const reviewed = locale === "en" || locale === "ru";
  const ru = locale === "ru";
  const to = (path: string) => localizedPath(locale, path);
  const products = [
    ["/spc-flooring", dict.nav.spcFlooring],
    ...(reviewed ? [["/lvt-flooring", ru ? "Плитка LVT" : "LVT flooring"]] : []),
    ["/wall-panels", dict.nav.wallPanels],
    ["/accessories", dict.nav.accessories],
  ];
  const resources = [
    ["/factory", dict.nav.factory],
    ["/oem-service", dict.nav.oemService],
    ["/about", dict.nav.about],
    ["/certifications", dict.nav.certifications],
    ["/faq", "FAQ"],
    ["/blog", dict.nav.blog],
  ];
  return <footer className="brand-footer brand-dark">
    <div className="brand-wrap">
      <div className="brand-footer__grid">
        <div>
          <Link href={to("/")} className="brand-wordmark">ESHSIRE<span>.</span></Link>
          <p>{ru ? "Производитель напольных покрытий и интерьерных панелей. Завод в Китае." : locale === "en" ? "Flooring and interior panel manufacturer. China Factory." : dict.meta.siteDescription}</p>
        </div>
        <nav aria-label={ru ? "Продукция" : "Products"}>{products.map(([path, label]) => <Link key={path} href={to(path)}>{label}</Link>)}</nav>
        <nav aria-label={ru ? "Информация для покупателей" : "Buyer resources"}>{resources.map(([path, label]) => <Link key={path} href={to(path)}>{label}</Link>)}</nav>
        <div>
          <Link href={to("/contact")} className="brand-footer__contact">{dict.nav.contact} ↗</Link>
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          <a href={getWhatsAppUrl(locale)} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
        </div>
      </div>
      <div className="brand-footer__bottom">
        <span>© {new Date().getUTCFullYear()} ESHSIRE</span>
        {ru && <Link href="/ru/privacy">Персональные данные</Link>}
      </div>
    </div>
  </footer>;
}
