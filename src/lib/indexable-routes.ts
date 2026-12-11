import { indexableLocales } from "@/i18n/locales";
import { productDetailRoutes } from "@/content/product-specifications";

// Register a route only after its localized body and metadata are ready.
export const indexableRoutes = [
  "",
  "/spc-flooring",
  "/spc-flooring/specs",
  "/wall-panels",
  "/lvt-flooring",
  "/accessories",
  "/factory",
  "/oem-service",
  "/about",
  "/contact",
  "/faq",
  "/certifications",
  "/spc-flooring-oem-manufacturer",
  "/spc-flooring-for-distributors",
  "/spc-flooring-container-loading",
  "/wall-panel-supplier-china",
  "/mixed-container-spc-flooring-wall-panels",
  "/applications/private-label-spc-flooring-supply",
  "/applications/hospitality-commercial-flooring",
  "/applications/education-high-traffic-flooring",
  "/applications/residential-renovation-supply",
  "/applications/office-retail-flooring-supply",
  "/applications/easy-maintenance-public-spaces",
  "/applications/interior-wall-panel-solutions",
  "/blog",
  ...productDetailRoutes.filter(({ image, specs }) => image && specs.length > 0).map(({ path }) => path),
].map((path) => ({ path, locales: indexableLocales }));
