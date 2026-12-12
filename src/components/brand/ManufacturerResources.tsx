import Link from "next/link";
import { russianPages } from "@/content/russian-products";
import { brandPhotos } from "@/content/manufacturer-editorial";
import { Action, Masthead, ProcurementCTA, SectionTitle, type ReviewLocale } from "./Editorial";

type Resource = "/about" | "/oem-service" | "/faq" | "/certifications";

const english = {
  "/about": {
    title: "A manufacturing partner for interior materials.",
    description: "ESHSIRE is a flooring and interior building materials manufacturer with a factory in China. We work with distributors, importers and contractors.",
    rows: [
      ["Factory production", "Review the SPC production line and agree the product specification and quality checks before confirming a run."],
      ["Product selection", "Compare rigid-core SPC, LVT and interior panels. We confirm the finish, edge, installation and scope of documents for the selected SKU."],
      ["International supply", "Plan cartons, labels, pallet configuration and container loading around the order and destination requirements."],
    ],
  },
  "/oem-service": {
    title: "Your brand. Our China factory.",
    description: "Develop a private-label range with ESHSIRE. Agree the product, packaging and approval steps before production.",
    rows: [
      ["Share the brief", "Send your SKU list, intended market, quantities, target date and label requirements."],
      ["Approve product and packaging", "Review decor, finish, structure and packaging artwork. Confirm label language, barcode and carton markings."],
      ["Confirm the trial or bulk order", "Approve the sample and written specification. Minimums, custom options and timing are confirmed per order."],
      ["Review checks and dispatch", "Agree inspection checkpoints, pallet labels and packing details before shipment. Retain the reference sample for reorders."],
    ],
  },
  "/faq": {
    title: "Questions about ordering.",
    description: "Answers for buyers comparing materials, requesting samples and preparing an import order.",
    rows: [
      ["What do I need for a quote?", "Share your product series or reference SKU, application, target quantity, destination and desired order date."],
      ["How do I choose between SPC and LVT?", "SPC uses a rigid core with a floating click installation. LVT is offered in dryback, self-adhesive, loose lay and click systems. Confirm the substrate and installation rules for your SKU."],
      ["How long do samples and bulk orders take?", "The usual reference is 7–15 days for samples and 20–30 days for bulk production. Confirm timing on the quotation."],
      ["How do I check test documentation?", "Send the model, market and required test method. Review the report number, issuer, date, scope and the construction tested."],
      ["Can I order under my own brand?", "Discuss packaging and product requirements before ordering. Confirm sample approval, artwork, minimums and packing details for the selected product."],
    ],
  },
  "/certifications": {
    title: "Test documentation by product.",
    description: "Send the product model and destination requirements so the scope of available documents can be checked before ordering.",
    rows: [
      ["Identify the model", "Provide the exact SKU, construction and intended use. Include the standard or test method required by your buyer or project."],
      ["Verify the scope", "Check the issuing laboratory, report number, date and tested construction against the specification for your order."],
      ["Agree inspection checkpoints", "For pre-shipment checks, confirm the applicable dimensions, appearance, joint, packing and labelling requirements."],
    ],
  },
};

export function ManufacturerResources({ locale, path }: { locale: ReviewLocale; path: Resource }) {
  const ru = locale === "ru";
  const source = russianPages[path];
  const content = english[path];
  const faq = path === "/faq";
  const oem = path === "/oem-service";
  const picture = path === "/about" ? brandPhotos.factory : oem ? brandPhotos.packaging
    : path === "/certifications" ? brandPhotos.inspection : undefined;
  const rows = ru ? (faq ? source.faq ?? source.sections : source.sections) : content.rows;
  const contact = `/${locale}/contact${oem ? "?product=oem" : ""}#quote-form`;
  return <div className="brand-surface">
    <Masthead label={oem ? "OEM / ODM" : "ESHSIRE"} title={ru ? source.heading ?? source.title : content.title}
      description={ru ? source.description : content.description}
      photo={picture ? { src: picture, alt: "" } : undefined}
      actions={<Action href={contact}>{ru ? "Связаться с отделом продаж" : "Contact sales"}</Action>} />
    <section className="brand-section brand-wrap">
      <SectionTitle title={faq ? (ru ? "Частые вопросы" : "Purchasing FAQ")
        : oem ? (ru ? "Этапы согласования OEM" : "From brief to production")
        : path === "/certifications" ? (ru ? "Что проверять в документах" : "What to check before you order")
        : (ru ? "Как мы работаем" : "How we work")} />
      {faq ? rows.map(([heading, body]) => <details className="brand-faq" key={heading}><summary>{heading}</summary><p>{body}</p></details>)
        : <ol className="brand-resource-list">{rows.map(([heading, body]) => <li key={heading}><h3>{heading}</h3><p>{body}</p></li>)}</ol>}
      <div className="brand-related">
        {path !== "/about" && <Link href={`/${locale}/about`} className="brand-text-link">{ru ? "О компании" : "About ESHSIRE"}</Link>}
        <Link href={`/${locale}/factory`} className="brand-text-link">{ru ? "Производство и контроль" : "Factory and quality control"}</Link>
        <Link href={`/${locale}/blog`} className="brand-text-link">{ru ? "Материалы для закупщиков" : "Purchasing guides"}</Link>
      </div>
    </section>
    <ProcurementCTA locale={locale} product={oem ? "oem" : undefined} />
  </div>;
}
