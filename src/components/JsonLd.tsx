import { siteConfig, getAddress } from "@/lib/config";
import type { Locale } from "@/i18n/locales";
import { htmlLangMap } from "@/i18n/locales";
import { getDictionary } from "@/i18n/get-dictionary";

export async function JsonLd({ locale }: { locale: Locale }) {
  const dict = await getDictionary(locale);
  const orgId = `${siteConfig.url}/#organization`;
  const brandOnly = locale === "ru";
  const name = brandOnly ? "ESHSIRE" : siteConfig.name;
  const description = brandOnly
    ? "ESHSIRE — производитель из Китая. Поставки SPC-покрытий и стеновых панелей для оптовых покупателей."
    : dict.meta.siteDescription;

  const graph = [
    {
      "@type": "Organization",
      "@id": orgId,
      name,
      url: siteConfig.url,
      email: siteConfig.email,
      telephone: siteConfig.phone,
      address: { "@type": "PostalAddress", addressCountry: "CN" },
      ...(!brandOnly && {
        location: {
          "@type": "Place",
          name: dict.nav.factory,
          address: { "@type": "PostalAddress", addressRegion: "Shandong", addressCountry: "CN" },
        },
        department: {
          "@type": "Organization",
          name: dict.common.address,
          address: {
            "@type": "PostalAddress",
            streetAddress: getAddress(locale),
            addressLocality: "Beijing",
            addressCountry: "CN",
          },
        },
      }),
      contactPoint: {
        "@type": "ContactPoint",
        name: siteConfig.contactPerson,
        telephone: siteConfig.phone,
        email: siteConfig.email,
        contactType: "sales",
        availableLanguage: ["English", "Chinese"],
      },
      description,
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name,
      description,
      inLanguage: htmlLangMap[locale],
      publisher: { "@id": orgId },
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
