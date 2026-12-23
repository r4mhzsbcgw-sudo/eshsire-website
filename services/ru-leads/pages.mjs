import { statuses, thicknesses, layers } from "./core.mjs";
import lvt from "./lvt-options.json" with { type: "json" };
import { products, requestedProduct } from "./products.mjs";
const layout=(title,body,script)=>`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} — ESHSIRE</title>
<style>*{box-sizing:border-box}body{margin:0;color:#edf2fb;background:#131b29;font:16px/1.55 system-ui}main{margin:auto;max-width:920px;padding:clamp(16px,5vw,55px)}form,section{padding:clamp(16px,4vw,30px);background:#202c40;border:1px solid #526077;border-radius:12px}fieldset,legend,.grid,label,input,textarea,select{min-inline-size:0}select{width:100%}legend{overflow-wrap:anywhere}label{display:grid;gap:6px;margin:12px 0}input,textarea,select,button{max-width:100%;padding:10px;border:1px solid #91a1b6;border-radius:6px;font:inherit}button{background:#ffdd85;color:#18170f;font-weight:700;cursor:pointer}a{color:#ffdd85}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px}pre{white-space:pre-wrap;overflow-wrap:anywhere}#result{min-height:2em}[hidden]{display:none!important}@media(max-width:600px){.grid{grid-template-columns:1fr}}</style><main><p>ESHSIRE · B2B</p><h1>${title}</h1>${body}</main>${script?`<script src="${script}" defer></script>`:""}</html>`;
const options=(items)=>items.map(([k,v])=>`<option value="${k}">${v}</option>`).join("");
const empty='<option value="">Не выбрано</option>';
export const formPage=(cfg,product)=>layout("Запрос оптового предложения",cfg.intake ? `
  ${cfg.test?'<p>Тестовый режим. Используйте только вымышленные данные.</p>':""}
  <form method="post">
    <div class="grid"><label>Продукт<select name="product" required>${empty}${products.map(([id,label])=>`<option value="${id}"${requestedProduct(product)===id?" selected":""}>${label}</option>`).join("")}</select></label>
    <label>Компания<input name="company" required maxlength="160"></label><label>Имя (необязательно)<input name="name" maxlength="100"></label>
    <label>Код страны (например, RU)<input name="country" minlength="2" maxlength="2" required></label><label>Место поставки<input name="destination" maxlength="100"></label>
    <label>Количество и единица измерения<input name="quantity" maxlength="100"></label>
    <label>Способ связи<select name="channel">${options([["email","Электронная почта"],["phone","Телефон"],["whatsapp","WhatsApp"]])}</select></label>
    <label>Адрес электронной почты или номер с кодом страны<input name="contact" required maxlength="254"></label></div>
    <fieldset id="lvt" hidden><legend>Параметры LVT подбираются отдельно</legend><div class="grid">
    <label>Толщина, мм<select name="thickness">${empty}${options(thicknesses.map(v=>[v,v.replace(".",",")]))}</select></label>
    <label>Защитный слой, мм<select name="layer">${empty}${options(layers.map(v=>[v,v==="custom"?"По запросу":v.replace(".",",")]))}</select></label>
    <label>Тип монтажа<select name="installation">${empty}${options(lvt.installations.map(({id,label})=>[id,label]))}</select></label></div></fieldset>
    <label>Требования к партии<textarea name="notes" maxlength="1500"></textarea></label>
    <label hidden>Сайт<input name="website" tabindex="-1" autocomplete="off"></label>
    ${cfg.test?'<p>Тестовое уведомление: заявки не являются коммерческими и не отправляются в аналитику.</p>':'<a href="/privacy" target="_blank" rel="noopener">Уведомление об обработке данных</a>'}
    <label><span><input name="acknowledged" type="checkbox" required> Я ознакомился с уведомлением.</span></label>
    ${cfg.requiresConsent?'<label><span><input name="consent" type="checkbox" required> Я даю отдельное согласие на обработку данных для ответа на заявку в соответствии с условиями уведомления.</span></label>':""}
    ${!cfg.test&&cfg.measurementApproved?'<label><span><input name="analyticsConsent" type="checkbox"> Я согласен на необязательную аналитику согласно утверждённому уведомлению.</span></label>':""}
    <button disabled>Отправить заявку</button><noscript>Для отправки нужен JavaScript.</noscript>
    <p id="result" role="status" aria-live="polite"></p>
  </form>`:"<p>Приём заявок пока не открыт. Персональные данные не запрашиваются.</p>",cfg.intake?"/form.js":null);

export const browserScript=`
const form=document.querySelector("form"), result=document.querySelector("#result"), button=form.querySelector("button"), box=document.querySelector("#lvt");
let key, busy=false;
const sync=()=>{box.hidden=form.elements.product.value!=="lvt";box.disabled=box.hidden;};
form.elements.product.addEventListener("change",sync);sync();button.disabled=false;
form.addEventListener("submit",async event=>{
  event.preventDefault();if(busy)return;
  busy=true;button.disabled=true;result.textContent="Проверяем сохранение…";
  key ||= crypto.randomUUID();
  const entries=Object.fromEntries(new FormData(form));
  entries.acknowledged=entries.acknowledged==="on";entries.consent=entries.consent==="on";entries.analyticsConsent=entries.analyticsConsent==="on";
  try {
    const r=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":key},body:JSON.stringify(entries),signal:AbortSignal.timeout(12000)});
    const data=await r.json();
    if(!r.ok||data.ok!==true||data.stored!==true||data.notificationQueued!==true){
      result.textContent=r.status===409?"Данные отличаются от предыдущей отправки. Восстановите исходные данные или обратитесь в отдел продаж.":r.status===400?"Проверьте обязательные поля и контакт.":"Сохранение не подтверждено. Поля сохранены; повторите отправку позже.";
      return;
    }
    const note=document.createElement("p");note.setAttribute("role","status");note.className="receipt";
    note.textContent=(data.test?"Тестовая заявка сохранена. ":"Заявка сохранена. ")+"Номер: "+data.id;
    form.replaceWith(note);
  } catch {result.textContent="Сохранение не подтверждено. Поля сохранены; повторите отправку позже."}
  finally {busy=false;button.disabled=false}
});
`;
export const portalPage=layout("Управление заявками",`<section><form id="filters"><label>Продукт<select name="product">${empty}${options(products)}</select></label><label>Страна<input name="country" maxlength="80"></label><label>С даты (UTC)<input type="date" name="from"></label><button>Найти</button></form>
<p id="msg" role="status"></p><div id="list"></div><pre id="detail"></pre>
<form id="edit" hidden><label>Состояние<select name="status">${options(statuses.map((x,i)=>[x,["Новая","Связались","Расчёт","Образцы","Переговоры","Выиграна","Закрыта"][i]]))}</select></label><label>Заметка<textarea name="note" maxlength="1500"></textarea></label><button>Сохранить</button></form></section>`,"/admin.js");
export const portalScript=`
const list=document.querySelector("#list"), msg=document.querySelector("#msg"), edit=document.querySelector("#edit"), detail=document.querySelector("#detail");
let selected;
async function call(path,opts){const r=await fetch(path,opts);if(!r.ok)throw new Error();return r.json();}
document.querySelector("#filters").onsubmit=async e=>{
  e.preventDefault();list.replaceChildren();detail.textContent="";edit.hidden=true;
  try {for(const x of await call("/admin/leads?"+new URLSearchParams(new FormData(e.target)))){
    const row=document.createElement("p"),b=document.createElement("button");b.textContent=[x.product.toUpperCase(),x.country,new Date(x.created_at).toLocaleDateString("ru"),x.status].join(" · ");
    b.onclick=async()=>{edit.hidden=true;detail.textContent="";try{
      const data=await call("/admin/leads/"+x.inquiry_id);selected=x.inquiry_id;detail.textContent=JSON.stringify(data,null,2);edit.elements.status.value=data.status;edit.hidden=false;
    }catch{msg.textContent="Доступ к деталям не предоставлен."}};
    row.append(b);list.append(row);
  }}catch{msg.textContent="Список недоступен."}
};
edit.onsubmit=async e=>{e.preventDefault();try{
  await call("/admin/leads/"+selected,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(edit)))});
  msg.textContent="Изменения сохранены.";edit.reset();edit.hidden=true;detail.textContent="";
}catch{msg.textContent="Не удалось сохранить изменения."}};
`;
