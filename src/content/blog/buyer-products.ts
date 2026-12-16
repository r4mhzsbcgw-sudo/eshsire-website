import type { BlogPost } from "./types";

export type BlogBuyerProduct = "spc-flooring" | "lvt-flooring" | "wall-panels";
type ProductFields = Pick<BlogPost, "slug" | "productCategory" | "publishSlot" | "internalLinks">;
const knownProducts: BlogBuyerProduct[] = ["spc-flooring", "lvt-flooring", "wall-panels"];

export function blogPrimaryProduct(post: ProductFields): BlogBuyerProduct {
  const category = post.productCategory?.toLowerCase() ?? "";
  if (post.publishSlot === "wall-panel" || /wall.panel/.test(category) || post.slug.startsWith("wall-panel")) return "wall-panels";
  if (/\blvt\b|\blvp\b/.test(category)) return "lvt-flooring";
  return "spc-flooring";
}

/** Keep editorial primary categorization; expose other directly referenced product choices too. */
export function blogBuyerProducts(post: ProductFields): BlogBuyerProduct[] {
  const primary = blogPrimaryProduct(post);
  const paths = (post.internalLinks ?? []).map(href => href.replace(/^\/(en|ru|zh|es|fr|ar)\//, "/").split(/[?#]/)[0]);
  return [primary, ...knownProducts.filter(product => product !== primary && paths.includes("/" + product))];
}

export function blogProductPath(product: BlogBuyerProduct): string {
  return product === "spc-flooring" ? "/spc-flooring/specs" : "/" + product;
}
