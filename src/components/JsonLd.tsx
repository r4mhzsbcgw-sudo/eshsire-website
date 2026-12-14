import { siteConfig } from "@/lib/config";
import type { Locale } from "@/i18n/locales";
import { htmlLangMap } from "@/i18n/locales";
import { manufacturerDescription } from "@/config/manufacturer";

export function JsonLd({ locale }: { locale: Locale }) {
  const orgId = `${siteConfig.url}/#organization`;
  const name = siteConfig.name;
  const description = manufacturerDescription(locale);

  const graph = [
    {
      "@type": "Organization",
      "@id": orgId,
      name,
      url: siteConfig.url,
      email: siteConfig.email,
      contactPoint: {
        "@type": "ContactPoint",
        name: siteConfig.contactPerson,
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
