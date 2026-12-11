"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageHeroProps {
  title: string;
  subtitle: string;
  image?: string;
  imageCaption?: string;
  icon?: ReactNode;
  step?: number;
  unoptimized?: boolean;
  showBreadcrumbs?: boolean;
  breadcrumbParent?: { label: string; href: string };
  breadcrumbLabel?: string;
}

export function PageHero({
  title, subtitle, image, imageCaption, icon, showBreadcrumbs = true,
  breadcrumbParent, breadcrumbLabel, unoptimized = false,
}: PageHeroProps) {
  return <section className={image ? "brand-mast brand-mast--photo" : "brand-mast"}>
    <div className="brand-mast__copy">
      {showBreadcrumbs && <Breadcrumbs parent={breadcrumbParent} currentLabel={breadcrumbLabel} />}
      {icon && <div className="mb-4 w-12 text-accent">{icon}</div>}
      <h1>{title}</h1>
      <p className="brand-lede">{subtitle}</p>
    </div>
    {image && <figure className="brand-mast__photo">
      <Image src={image} alt="" fill priority sizes="(max-width: 700px) 100vw, 55vw" unoptimized={unoptimized} className="brand-image" />
      {imageCaption && <figcaption>{imageCaption}</figcaption>}
    </figure>}
  </section>;
}
