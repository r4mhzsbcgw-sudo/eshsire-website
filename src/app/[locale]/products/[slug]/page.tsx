import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/pages/ProductDetails";
import { BreadcrumbJsonLd } from "@/components/seo/StructuredData";
import { productDetailRoutes } from "@/content/product-specifications";
import { buildPageMetadata } from "@/lib/seo";

type Props = { params: { locale: string; slug: string } };

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return ["en", "ru"].includes(params.locale) ? productDetailRoutes.map(({ slug }) => ({ slug })) : [];
}

export function generateMetadata({ params }: Props) {
  const product = productDetailRoutes.find(({ slug }) => slug === params.slug);
  const { locale } = params;
  if (!product || (locale !== "en" && locale !== "ru")) return {};
  const l = locale === "ru" ? 1 : 0;
  const metadata = buildPageMetadata({
    locale, path: product.path, title: product.name[l] + " | ESHSIRE",
    description: product.description[l], ogImage: product.image,
  });
  return product.image ? metadata : {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [] },
    twitter: { ...metadata.twitter, images: [] },
  };
}

export default function ProductPage({ params }: Props) {
  const product = productDetailRoutes.find(({ slug }) => slug === params.slug);
  const { locale } = params;
  if (!product || (locale !== "en" && locale !== "ru")) notFound();
  return <>
    <BreadcrumbJsonLd locale={locale} path={product.path} currentName={product.name[locale === "ru" ? 1 : 0]} />
    <ProductDetails product={product} locale={locale} standalone />
  </>;
}
