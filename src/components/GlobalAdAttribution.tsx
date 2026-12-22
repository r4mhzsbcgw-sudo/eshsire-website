"use client";
import { useEffect } from "react";

// The approved minimal receipt ledger does not process campaign identifiers.
// Clear any tab-local values from earlier candidate builds; keep the separate
// Russian analytics consent mechanism and ordinary GA4 acquisition untouched.
export function GlobalAdAttribution(){
  useEffect(()=>{try{
    sessionStorage.removeItem("eshsire_global_ad_source_v1");
    localStorage.removeItem("eshsire_global_attribution_consent_v1");
  }catch{/* Storage may be unavailable. */}},[]);
  return null;
}
