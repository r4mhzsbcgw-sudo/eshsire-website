"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { rememberRussianAttribution } from "@/lib/ru-attribution";
import { products } from "@/content/product-specifications";

const preferenceKey = "eshsire_ru_metrica_v1";
const signal = "eshsire-metrica-preference";
const idText = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID ?? "";
const counter = /^\d{5,12}$/.test(idText) ? Number(idText) : 0;
type Goal = "lead_submit_success" | "whatsapp_click" | "email_click" | "phone_click" | "catalog_download" | "product_page_view";
type Tag = (...args: unknown[]) => void;
const productPaths = new Map([
  ["/ru/spc-flooring-for-distributors", "spc-flooring"],
  ["/ru/lvt-flooring", "lvt-flooring"],
  ["/ru/wall-panels", "wall-panels"],
  ...products.map(product => ["/ru" + product.path, product.slug] as const),
]);
let active = false;

declare global {
  interface Window {
    ym?: Tag & { a?: unknown[][]; l?: number };
  }
}

function hasConsent() {
  try { return localStorage.getItem(preferenceKey) === "yes"; }
  catch { return false; }
}

export function russianGoal(goal: Goal, product?: string, intent?: "price" | "samples" | "catalog") {
  if (active && counter && hasConsent() && location.pathname.match(/^\/ru(?:\/|$)/)) {
    if (product) window.ym?.(counter, "reachGoal", goal, { product, ...(intent && { request_intent: intent }) });
    else window.ym?.(counter, "reachGoal", goal);
  }
}

export function RussianAnalytics({ approved }: { approved: boolean }) {
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);
  const initialized = useRef(false);
  const prior = useRef("");

  useEffect(() => {
    function readPreference() { setAllowed(hasConsent()); }
    readPreference();
    window.addEventListener("storage", readPreference);
    window.addEventListener(signal, readPreference);
    return () => {
      window.removeEventListener("storage", readPreference);
      window.removeEventListener(signal, readPreference);
    };
  }, []);

  useEffect(() => {
    rememberRussianAttribution();
    active = false;
    if (!approved || !counter || !allowed || !hasConsent() || !/^\/ru(?:\/|$)/.test(pathname)) return;
    if (!initialized.current) {
      if (!window.ym) {
        const queue: NonNullable<Window["ym"]> = (...args) => (queue.a ??= []).push(args);
        queue.l = Date.now();
        window.ym = queue;
      }
      window.ym(counter, "init", { defer: true, clickmap: false, trackLinks: false, webvisor: false, trackHash: false, ecommerce: false, sendTitle: false, childIframe: false });
      initialized.current = true;
    }
    active = true;
    if (prior.current === pathname) return;
    window.ym?.(counter, "hit", location.origin + pathname, { referer: prior.current ? location.origin + prior.current : location.origin });
    const product = productPaths.get(pathname);
    if (product) russianGoal("product_page_view", product);
    prior.current = pathname;
    return () => { active = false; };
  }, [approved, allowed, pathname]);

  useEffect(() => {
    if (!approved || !counter) return;
    function track(event: MouseEvent) {
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!anchor) return;
      const url = new URL(anchor.href);
      if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") russianGoal("whatsapp_click");
      else if (url.protocol === "mailto:") russianGoal("email_click");
      else if (url.protocol === "tel:") russianGoal("phone_click");
      else if (url.origin === location.origin && anchor.hasAttribute("data-catalog-download")) russianGoal("catalog_download");
    }
    document.addEventListener("click", track);
    return () => document.removeEventListener("click", track);
  }, [approved]);

  if (!approved || !counter) return null;
  return <>
    {allowed && <Script id="eshsire-yandex-metrica" src="https://mc.yandex.ru/metrika/tag.js" strategy="afterInteractive" />}
    <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-industrial-light">
      <button type="button" aria-pressed={allowed} className="underline hover:text-white" onClick={() => {
        try {
          localStorage.setItem(preferenceKey, allowed ? "no" : "yes");
          // Tear down the already-loaded third-party script in this document.
          if (allowed) location.reload();
          else window.dispatchEvent(new Event(signal));
        } catch { /* storage disabled: keep analytics off */ }
      }}>{allowed ? "Отключить Яндекс Метрику" : "Разрешить Яндекс Метрику"}</button>
    </div>
  </>;
}
