import type { Locale } from "@/i18n/locales";
import { getDictionarySync } from "@/i18n/get-dictionary";

export const siteConfig = {
  name: "ESHSIRE",
  contactPerson: "Jason",
  email: "jason@eshsiregroup.com",
  phone: "+86 15313057097",
  whatsapp: "8615313057097",
  wechat: "+86 15313057097",
  url: "https://www.eshsire.com",
  gaId: "G-4QKRM3S57M",
} as const;

export const navHrefs = [
  { href: "/" as const, key: "home" as const },
  { href: "/spc-flooring" as const, key: "spcFlooring" as const },
  { href: "/wall-panels" as const, key: "wallPanels" as const },
  { href: "/accessories" as const, key: "accessories" as const },
  { href: "/factory" as const, key: "factory" as const },
  { href: "/oem-service" as const, key: "oemService" as const },
  { href: "/about" as const, key: "about" as const },
  { href: "/contact" as const, key: "contact" as const },
];

export function getWhatsAppUrl(locale: Locale, message?: string) {
  const dict = getDictionarySync(locale);
  const text = encodeURIComponent(message ?? dict.whatsapp.defaultMessage);
  return `https://wa.me/${siteConfig.whatsapp}?text=${text}`;
}
