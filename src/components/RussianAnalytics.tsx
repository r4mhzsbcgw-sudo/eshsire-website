"use client";

import Script from "next/script";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { rememberRussianAttribution, clearRussianAttribution } from "@/lib/ru-attribution";
import { GoogleAnalytics } from "./GoogleAnalytics";

const preferenceKey = "eshsire_ru_analytics_consent_v2";
const preferenceChanged = "eshsire-ru-consent-changed";
const idText = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID ?? "";
const counter = /^\d{5,12}$/.test(idText) ? Number(idText) : 0;
type Goal = "lead_submit_success" | "whatsapp_click" | "email_click" | "phone_click" | "catalog_download" | "product_page_view";
type Tag = (...args: unknown[]) => void;
const productPaths = new Set(["/ru/spc-flooring", "/ru/spc-flooring-for-distributors", "/ru/lvt-flooring", "/ru/wall-panels"]);

declare global {
  interface Window {
    ym?: Tag & { a?: unknown[][]; l?: number };
  }
}

function hasConsent() {
  try { return localStorage.getItem(preferenceKey) === "yes"; }
  catch { return false; }
}

function subscribeToPreference(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === preferenceKey || event.key === null) listener();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(preferenceChanged, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(preferenceChanged, listener);
  };
}

const consentOnServer = () => false;

export function russianGoal(goal: Goal) {
  if (counter && window.eshsireRussianAnalyticsActive === true && hasConsent() && location.pathname.match(/^\/ru(?:\/|$)/)) window.ym?.(counter, "reachGoal", goal);
}

export function RussianAnalytics({ approved }: { approved: boolean }) {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeToPreference, hasConsent, consentOnServer);
  const allowed = approved && consent;
  const initialized = useRef(false);
  const prior = useRef("");
  useEffect(()=>{
    window.eshsireRussianAnalyticsActive=allowed;
    return ()=>{window.eshsireRussianAnalyticsActive=false};
  },[allowed]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if ((event.key === preferenceKey || event.key === null) && !hasConsent()) {
        clearRussianAttribution();
        if (allowed) location.reload();
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [approved, allowed]);

  useEffect(() => {
    if (!approved || !hasConsent()) { clearRussianAttribution(); return; }
    if (!allowed || !/^\/ru(?:\/|$)/.test(pathname)) return;
    rememberRussianAttribution();
    if (!counter) return;
    if (!initialized.current) {
      if (!window.ym) {
        const queue: NonNullable<Window["ym"]> = (...args) => (queue.a ??= []).push(args);
        queue.l = Date.now();
        window.ym = queue;
      }
      window.ym(counter, "init", { defer: true, clickmap: false, trackLinks: false, webvisor: false, trackHash: false, ecommerce: false, sendTitle: false, childIframe: false });
      initialized.current = true;
    }
    if (prior.current === pathname) return;
    window.ym?.(counter, "hit", location.origin + pathname, { referer: prior.current ? location.origin + prior.current : location.origin });
    if (productPaths.has(pathname)) russianGoal("product_page_view");
    prior.current = pathname;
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

  return <>
    {allowed && <GoogleAnalytics russian />}
    {allowed && counter > 0 && <Script id="eshsire-yandex-metrica" src="https://mc.yandex.ru/metrika/tag.js" strategy="afterInteractive" />}
    <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-industrial-light">
      <p>{approved
        ? "Необязательная аналитика и сохранение рекламного источника в этой вкладке. Без согласия они отключены."
        : "Статистика пока не активирована. Вы можете сохранить свой выбор; сбор данных начнётся только после активации статистики и при наличии вашего согласия."}</p>
      <button type="button" aria-pressed={consent} className="underline hover:text-white" onClick={() => {
        try {
          localStorage.setItem(preferenceKey, consent ? "no" : "yes");
          // Revoke consent immediately when analytics has already been loaded.
          if (consent && allowed) { clearRussianAttribution(); location.reload(); }
          else if (consent) { clearRussianAttribution(); window.dispatchEvent(new Event(preferenceChanged)); }
          else window.dispatchEvent(new Event(preferenceChanged));
        } catch { /* storage disabled: keep analytics off */ }
      }}>{consent ? "Отозвать согласие на аналитику" : "Разрешить аналитику"}</button>
    </div>
  </>;
}
