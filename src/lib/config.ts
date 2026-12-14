export const siteConfig = {
  name: "ESHSIRE",
  whatsappUrl: "https://wa.me/8615313057097",
  whatsappDisplay: "+86 153 1305 7097",
  contactPerson: "Jason",
  email: "jason@eshsiregroup.com",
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

export function getSalesEmailUrl(subject?: string) {
  return `mailto:${siteConfig.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}
