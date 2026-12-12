import { indexableLocales, type Locale } from "@/i18n/locales";
import { productDetailRoutes } from "@/content/product-specifications";
import { REAL_PROJECTS } from "@/content/real-projects";

// Register a route only after its localized body and metadata are ready.
const publicRoutes = [
  "",
  "/spc-flooring",
  "/spc-flooring/specs",
  "/wall-panels",
  "/accessories",
  "/pvc-ceiling-panels",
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
];
const launchLocales: readonly Locale[] = ["en", "ru"];

export const indexableRoutes = [
  ...publicRoutes.map(path => ({ path, locales: indexableLocales })),
  { path: "/blog", locales: ["en", "ru", "es", "zh"] as readonly Locale[] },
  { path: "/lvt-flooring", locales: launchLocales },
  ...REAL_PROJECTS.map(({ slug }) => ({ path: `/projects/${slug}`, locales: launchLocales })),
  ...productDetailRoutes.filter(({ image, specs }) => image && specs.length > 0)
    .map(({ path }) => ({ path, locales: launchLocales })),
];
