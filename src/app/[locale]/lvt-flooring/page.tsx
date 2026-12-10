import { notFound } from "next/navigation";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import { russianPages } from "@/content/russian-products";

const path = "/lvt-flooring";
const page = russianPages[path];

export function generateMetadata({ params }: { params: { locale: string } }) {
  return params.locale === "ru" ? russianMetadata(path, page, true) : {};
}

export default function LvtPage({ params }: { params: { locale: string } }) {
  if (params.locale !== "ru") notFound();
  return <RussianEditorial page={page} path={path} />;
}
