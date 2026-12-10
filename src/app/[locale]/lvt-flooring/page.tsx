import { notFound } from "next/navigation";
import { ProductCategoryLinks } from "@/components/pages/ProductCategoryLinks";
import Link from "next/link";
import { RussianEditorial } from "@/components/pages/RussianEditorial";
import { Button } from "@/components/ui/Button";
import { buildPageMetadata, pageUrl } from "@/lib/seo";
import { russianPages } from "@/content/russian-products";

const path = "/lvt-flooring";
const page = russianPages[path];
const title = "Wholesale LVT Flooring: Dryback and Self-Adhesive | ESHSIRE";
const description = "Compare glue-down and peel-and-stick luxury vinyl tile. Request samples and confirm thickness, minimum order quantity and pricing for each SKU.";

export function generateMetadata({ params }: { params: { locale: string } }) {
  const locale = params.locale;
  if (locale !== "ru" && locale !== "en") return {};
  const metadata = buildPageMetadata({ locale, path, title: locale === "ru" ? page.title : title, description: locale === "ru" ? page.description : description });
  return { ...metadata, alternates: { canonical: pageUrl(locale, path), languages: { en: pageUrl("en", path), ru: pageUrl("ru", path) } }, openGraph: { ...metadata.openGraph, images: [] }, twitter: { ...metadata.twitter, images: [] } };
}

export default function LvtPage({ params }: { params: { locale: string } }) {
  if (params.locale === "ru") return <><RussianEditorial page={page} path={path} /><ProductCategoryLinks locale="ru" group="lvt" /></>;
  if (params.locale !== "en") notFound();
  return <><article className="section-padding pt-32 sm:pt-36">
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold md:text-5xl">Dryback and self-adhesive LVT flooring</h1>
      <p>Both types of luxury vinyl tile bond to the subfloor. The difference is how the adhesive is applied.</p>
      <section><h2 className="text-2xl font-bold">Dryback: adhesive applied on site</h2>
        <p>The tile has no adhesive backing. The installer applies a compatible adhesive to the prepared subfloor and follows its instructions for open time and placement.</p></section>
      <section><h2 className="text-2xl font-bold">Self-adhesive: peel and stick</h2>
        <p>The tile has a factory-applied adhesive layer under a release liner. Check the SKU instructions for suitable substrates, surface preparation and any primer requirement before ordering.</p></section>
      <section><h2 className="text-2xl font-bold">Request a quote by SKU</h2>
        <p>Send the installation type, decor or SKU, target area and destination. Ask us to confirm total thickness, wear layer, minimum order quantity (MOQ), price and sample availability for each SKU.</p></section>
      <Button href="/en/contact" variant="primary">Contact us for an LVT quote</Button>
      <p>Looking for a floating floor? <Link className="text-accent" href="/en/spc-flooring">Compare click-lock SPC flooring</Link>.</p>
    </div>
  </article><ProductCategoryLinks locale="en" group="lvt" /></>;
}
