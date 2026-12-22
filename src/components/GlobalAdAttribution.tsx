"use client";
import { useEffect,useState } from "react";
import { usePathname } from "next/navigation";
import { cleanAdAttribution,globalPreference,globalSession } from "@/lib/inquiries/attribution";
import type { Locale } from "@/i18n/locales";
const copy:Partial<Record<Locale,[string,string,string]>>={
  en:["Allow this tab to save advertising campaign identifiers for your inquiry? Optional.","Allow campaign attribution","Withdraw permission"],
  zh:["是否允许本标签页保存广告来源标识，用于本次询盘？此项为可选。","允许广告来源归因","撤回授权"],
  es:["¿Permite guardar identificadores de campaña en esta pestaña para su consulta? Es opcional.","Permitir atribución","Retirar permiso"],
  fr:["Autoriser l’enregistrement des identifiants de campagne dans cet onglet pour votre demande ? Facultatif.","Autoriser l’attribution","Retirer l’autorisation"],
  ar:["هل تسمح بحفظ معرّفات الحملة في هذه الصفحة لطلبك؟ هذا اختياري.","السماح بإسناد الحملة","سحب الإذن"],
  de:["Dürfen Kampagnenkennungen für Ihre Anfrage in diesem Tab gespeichert werden? Freiwillig.","Kampagnenzuordnung erlauben","Erlaubnis zurückziehen"],
  it:["Consentire il salvataggio degli identificativi della campagna in questa scheda per la richiesta? Facoltativo.","Consenti attribuzione","Revoca consenso"],
  pt:["Permitir guardar identificadores de campanha nesta aba para sua consulta? Opcional.","Permitir atribuição","Revogar permissão"],
  ja:["お問い合わせのため、このタブに広告識別子を保存してもよろしいですか？任意です。","広告参照元を許可","許可を取り消す"],
  ko:["문의에 사용할 광고 캠페인 식별자를 이 탭에 저장하시겠습니까? 선택 사항입니다.","광고 출처 저장 허용","허용 철회"],
  th:["อนุญาตให้บันทึกตัวระบุแคมเปญในแท็บนี้สำหรับคำสอบถามหรือไม่ ไม่บังคับ", "อนุญาตการระบุแหล่งที่มา", "ถอนการอนุญาต"],
  tr:["Talebiniz için bu sekmede kampanya tanımlayıcıları saklansın mı? İsteğe bağlıdır.","Kampanya ilişkilendirmesine izin ver","İzni geri çek"],
  vi:["Cho phép lưu mã chiến dịch trong thẻ này cho yêu cầu của bạn? Không bắt buộc.","Cho phép ghi nhận nguồn","Thu hồi quyền"],
  id:["Izinkan penyimpanan pengenal kampanye di tab ini untuk permintaan Anda? Opsional.","Izinkan atribusi kampanye","Cabut izin"],
  he:["לאפשר שמירת מזהי קמפיין בכרטיסייה זו עבור הפנייה שלך? לא חובה.","אפשר שיוך קמפיין","בטל הרשאה"],
};
export function GlobalAdAttribution({approved,locale}:{approved:boolean;locale:Locale}){
  const path=usePathname();const [allowed,setAllowed]=useState(false);const labels=copy[locale]??copy.en!;
  useEffect(()=>{const update=()=>{try{const yes=approved&&localStorage.getItem(globalPreference)==="yes";window.eshsireGlobalAttributionApproved=yes;setAllowed(yes);if(!yes){sessionStorage.removeItem(globalSession);return;}const next=cleanAdAttribution(Object.fromEntries(new URLSearchParams(location.search)));if(Object.keys(next).length)sessionStorage.setItem(globalSession,JSON.stringify(next));}catch{window.eshsireGlobalAttributionApproved=false;}};update();window.addEventListener("storage",update);return()=>{window.removeEventListener("storage",update);window.eshsireGlobalAttributionApproved=false;};},[approved,path]);
  if(!approved)return null;
  return <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-industrial-light"><p>{labels[0]}</p><button type="button" aria-pressed={allowed} className="underline" onClick={()=>{try{const yes=!allowed;localStorage.setItem(globalPreference,yes?"yes":"no");window.eshsireGlobalAttributionApproved=yes;setAllowed(yes);if(yes){const next=cleanAdAttribution(Object.fromEntries(new URLSearchParams(location.search)));if(Object.keys(next).length)sessionStorage.setItem(globalSession,JSON.stringify(next));}else sessionStorage.removeItem(globalSession);}catch{window.eshsireGlobalAttributionApproved=false;}}}>{allowed?labels[2]:labels[1]}</button></div>;
}
