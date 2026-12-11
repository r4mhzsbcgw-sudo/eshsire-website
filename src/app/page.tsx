import type { Metadata } from "next";
import { LanguageHub } from "@/components/LanguageHub";
import { siteConfig } from "@/lib/config";
import { deploymentRobots } from "@/lib/robots";

export const metadata: Metadata = {
  title: `${siteConfig.name} | Language`,
  description: "Choose your language — ESHSIRE B2B SPC flooring & wall panel manufacturer.",
  robots: deploymentRobots({ index: false, follow: true }),
  alternates: {
    canonical: siteConfig.url,
  },
};

export default function RootLanguagePage() {
  return <LanguageHub />;
}
