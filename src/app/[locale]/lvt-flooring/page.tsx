import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/StructuredData";
import { notFound } from "next/navigation";
import { ProductCategoryLinks } from "@/components/pages/ProductCategoryLinks";
import { buildPageMetadata, pageUrl } from "@/lib/seo";
import { russianPages } from "@/content/russian-products";

const path = "/lvt-flooring";
const page = russianPages[path];
const title = "Wholesale LVT Flooring: Dryback, Self-Adhesive, Loose Lay and Click | ESHSIRE";
const description = "Compare four luxury vinyl tile installation systems from ESHSIRE. Request samples and confirm thickness, minimum order quantity and pricing for each SKU.";

export function generateMetadata({ params }: { params: { locale: string } }) {
  const locale = params.locale;
  if (locale !== "ru" && locale !== "en") return {};
  const metadata = buildPageMetadata({ locale, path, title: locale === "ru" ? page.title : title, description: locale === "ru" ? page.description : description });
  return { ...metadata, alternates: { canonical: pageUrl(locale, path), languages: { en: pageUrl("en", path), ru: pageUrl("ru", path) } }, openGraph: { ...metadata.openGraph, images: [] }, twitter: { ...metadata.twitter, images: [] } };
}

export default function LvtPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (locale !== "en" && locale !== "ru") notFound();
  return <>
    <BreadcrumbJsonLd locale={locale} path={path} />
    <WebPageJsonLd locale={locale} path={path} name={locale === "ru" ? page.title : title} description={locale === "ru" ? page.description : description} />
    <ProductCategoryLinks locale={locale} group="lvt" />
  </>;
}
