import type { BlogPost } from "./types";
import { parseProductInterest, type ProductInterest } from "../../lib/inquiries/types";

export type BlogBuyerProduct = ProductInterest;
type ProductFields = Pick<BlogPost, "slug" | "productCategory" | "publishSlot" | "internalLinks" | "inquiryProducts">;

/** Explicit editorial choices win. Never silently default an unknown need to SPC. */
export function blogPrimaryProduct(post: ProductFields): BlogBuyerProduct | undefined {
  if (post.inquiryProducts) return post.inquiryProducts.length === 1 ? parseProductInterest(post.inquiryProducts[0]) : undefined;
  const text = `${post.slug} ${post.productCategory ?? ""}`.toLowerCase();
  if (/mixed.container|flooring.and.wall|flooring-wall-panels/.test(text)) return "mixed-container";
  if (/pvc.ceiling|ceiling.application/.test(text)) return "pvc-ceiling";
  if (/accessor|skirting|edge.trim/.test(post.slug)) return "accessories";
  if (/\boem\b|private.label/.test(text.replaceAll("-", " "))) return "oem";
  if (/uv.marble|uv.panel/.test(text)) return "uv-panels";
  if (/bamboo/.test(text)) return "bamboo-wood-fiber-wall-panels";
  if (/carbon.crystal/.test(text)) return "carbon-crystal-wall-panels";
  if (/wpc/.test(text)) return "wpc-wall-panels";
  if (/lvt|lvp/.test(text) && /spc/.test(text)) return undefined;
  if (/lvt|lvp/.test(text)) return "lvt-flooring";
  if (/wall.panel/.test(text) || post.publishSlot === "wall-panel") return "wall-panels";
  if (/spc/.test(text)) return "spc-flooring";
  return undefined;
}

export function blogBuyerProducts(post: ProductFields): BlogBuyerProduct[] {
  if(post.inquiryProducts) return post.inquiryProducts.filter((p): p is ProductInterest => !!parseProductInterest(p));
  const primary = blogPrimaryProduct(post);
  const text = `${post.slug} ${post.productCategory ?? ""}`.toLowerCase();
  const choices: ProductInterest[] = primary ? [primary] : [];
  if (/spc/.test(text) && /lvt|lvp/.test(text)) choices.push("spc-flooring", "lvt-flooring");
  for(const href of post.internalLinks ?? []){
    const product = parseProductInterest(new URL(href,"https://www.eshsire.com").searchParams.get("product"));
    if(product) choices.push(product);
  }
  return [...new Set(choices)];
}

export function blogProductPath(product: BlogBuyerProduct | undefined): string {
  const paths: Record<ProductInterest,string> = {
    "spc-flooring":"/spc-flooring/specs", "lvt-flooring":"/lvt-flooring", "wall-panels":"/wall-panels",
    "wpc-wall-panels":"/wall-panels#wpc-panels", "bamboo-wood-fiber-wall-panels":"/wall-panels#bamboo-fiber",
    "carbon-crystal-wall-panels":"/wall-panels#carbon-crystal", "pvc-ceiling":"/wall-panels#pvc-ceiling",
    "uv-panels":"/wall-panels", accessories:"/accessories", "mixed-container":"/mixed-container-spc-flooring-wall-panels", oem:"/oem-service",
  };
  return product ? paths[product] : "/contact#quote-form";
}

export function blogQuotePath(slug: string, product?: BlogBuyerProduct): string {
  return `/contact?${product ? `product=${product}&` : ""}article=${encodeURIComponent(slug)}#quote-form`;
}

/** Reading affinity is broader than an inquiry interest; never use this to preselect the form. */
export function blogReadingFamily(product: BlogBuyerProduct): string {
  if (["wpc-wall-panels", "bamboo-wood-fiber-wall-panels", "carbon-crystal-wall-panels", "uv-panels", "pvc-ceiling"].includes(product)) return "wall-panels";
  if (product === "lvt-flooring") return "flooring";
  if (product === "spc-flooring") return "flooring";
  return product;
}
