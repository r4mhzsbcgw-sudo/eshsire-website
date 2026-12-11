import Link from "next/link";
import { languageMenuLocales, localeLabels } from "@/i18n/locales";
import { Masthead, Action } from "@/components/brand/Editorial";
import { brandPhotos } from "@/content/manufacturer-editorial";

export function LanguageHub() {
  return <main className="brand-surface">
    <Masthead home label="ESHSIRE · China Factory" title="Flooring & wall panels, direct from our factory."
      description="Explore products, manufacturing and private-label supply in your preferred language."
      photo={{ src: brandPhotos.spc, alt: "Wood-look SPC flooring in an interior setting" }}
      actions={<><Action href="/en">Visit the English site</Action><a href="/ru" lang="ru" className="brand-action brand-action--secondary">Сайт на русском<span aria-hidden="true">→</span></a></>}
    />
    <section className="brand-wrap brand-section">
      <h2 className="brand-section-title text-3xl font-semibold">Choose your language</h2>
      <div className="brand-product-index">
        {languageMenuLocales.map(locale => {
          const label = <>{localeLabels[locale].nativeName}<span aria-hidden="true">↗</span></>;
          return locale === "ru"
            ? <a key={locale} href="/ru" className="brand-product-index__item" lang={locale}>{label}</a>
            : <Link key={locale} href={`/${locale}`} className="brand-product-index__item" lang={locale}>{label}</Link>;
        })}
      </div>
    </section>
  </main>;
}
