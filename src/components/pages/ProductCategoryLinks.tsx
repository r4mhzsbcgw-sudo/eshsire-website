import Link from "next/link";
import { productDetailRoutes } from "@/content/product-specifications";

export function ProductCategoryLinks({ locale, group }: { locale: "en" | "ru"; group: "lvt" | "panels" }) {
  const ru = locale === "ru";
  return <nav aria-label={ru ? "Каталог продукции" : "Product details"} className="section-padding mx-auto max-w-5xl">
    <h2 className="mb-3 text-xl font-semibold">{ru ? "Выберите серию" : "Choose a product series"}</h2>
    <ul className="flex flex-wrap gap-x-6 gap-y-3">
      {productDetailRoutes.filter(product => product.slug.endsWith("-lvt") === (group === "lvt")).map(product =>
        <li key={product.slug}><Link className="text-accent underline" href={`/${locale}${product.path}`}>{product.name[ru ? 1 : 0]}</Link></li>)}
    </ul>
  </nav>;
}
