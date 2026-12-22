const fields=["utm_source","utm_medium","utm_campaign","utm_content","gclid","gbraid","wbraid","yclid"] as const;
export type AdAttribution=Partial<Record<(typeof fields)[number],string>>;
export const globalPreference="eshsire_global_attribution_consent_v1";
export const globalSession="eshsire_global_ad_source_v1";
export function cleanAdAttribution(input:unknown):AdAttribution{
  if(!input||typeof input!=="object"||Array.isArray(input))return {};
  const result:AdAttribution={};
  for(const k of fields){const value=(input as Record<string,unknown>)[k];if(typeof value!=="string")continue;
    const valid=k.endsWith("clid")||k.endsWith("braid")?/^[a-z0-9_-]{10,160}$/i:/^(?=.*[a-z])[a-z0-9_-]{1,64}$/i;
    if(valid.test(value)&&(!k.startsWith("utm_")||!/\d{8,}/.test(value)))result[k]=value;
  }
  return result;
}
export function getSubmissionAttribution(locale:string){
  try{
    const consent=locale==="ru"?localStorage.getItem("eshsire_ru_analytics_consent_v2")==="yes"&&window.eshsireRussianAnalyticsActive===true:localStorage.getItem(globalPreference)==="yes"&&window.eshsireGlobalAttributionApproved===true;
    if(!consent)return {};
    const data=cleanAdAttribution(JSON.parse(sessionStorage.getItem(locale==="ru"?"eshsire_ru_attribution_v1":globalSession)??"{}"));
    return {attributionConsent:true,attribution:data};
  }catch{return {};}
}
declare global{interface Window{eshsireGlobalAttributionApproved?:boolean}}
