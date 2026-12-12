import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export type ReviewLocale = "en" | "ru";
export type Photo = { src: string; alt: string; position?: string };

export function Picture({ photo, priority = false, sizes = "(max-width: 700px) 100vw, 50vw" }: {
  photo: Photo;
  priority?: boolean;
  sizes?: string;
}) {
  return <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes={sizes}
    style={{ objectPosition: photo.position }} className="brand-image" />;
}

export function Action({ href, children, secondary = false, external = false }: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  external?: boolean;
}) {
  const className = secondary ? "brand-action brand-action--secondary" : "brand-action";
  const content = <>{children}<span aria-hidden="true">{external ? "↗" : "→"}</span></>;
  return external
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>
    : <Link href={href} className={className}>{content}</Link>;
}

export function Masthead({ label, title, description, photo, caption, actions, home = false }: {
  label?: string;
  title: string;
  description: string;
  photo?: Photo;
  caption?: string;
  actions?: ReactNode;
  home?: boolean;
}) {
  const className = ["brand-mast", photo && "brand-mast--photo", home && "brand-mast--home"].filter(Boolean).join(" ");
  return <section className={className}>
    <div className="brand-mast__copy">
      {label && <p className="brand-kicker">{label}</p>}
      <h1>{title}</h1>
      <p className="brand-lede">{description}</p>
      {actions && <div className="brand-actions">{actions}</div>}
    </div>
    {photo && <figure className="brand-mast__photo">
      <Picture photo={photo} priority sizes="(max-width: 700px) 100vw, (max-width: 1100px) 54vw, 60vw" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>}
  </section>;
}

export function SectionTitle({ label, title, children }: { label?: string; title: string; children?: ReactNode }) {
  return <header className="brand-section-title">
    {label && <p className="brand-kicker">{label}</p>}
    <h2>{title}</h2>
    {children && <p>{children}</p>}
  </header>;
}

export function ProcurementCTA({ locale, product }: { locale: ReviewLocale; product?: string }) {
  const ru = locale === "ru";
  return <aside className="brand-dark brand-band">
    <div className="brand-wrap brand-band__inner">
      <div>
        <h2>{ru ? "Подберём материалы под вашу закупку" : "Plan your next order with ESHSIRE."}</h2>
        <p>{ru ? "Укажите серию, объём и пункт назначения. Уточним доступные образцы, упаковку и сроки." : "Share your product, volume and destination. We’ll confirm sample options, packaging and lead times."}</p>
      </div>
      <Action href={`/${locale}/contact${product ? `?product=${product}` : ""}#quote-form`}>{ru ? "Запросить предложение" : "Request a quote"}</Action>
    </div>
  </aside>;
}
