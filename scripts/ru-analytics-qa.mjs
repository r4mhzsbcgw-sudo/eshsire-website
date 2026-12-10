import {spawn} from "node:child_process";
import assert from "node:assert/strict";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??"playwright");
const base="http://127.0.0.1:3193";
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3193"],{
  stdio:"ignore",env:{...process.env,VERCEL_ENV:"production",RU_ANALYTICS_APPROVED:"1"},
});
let browser;
try {
  let ready=false;
  for(let i=0;i<40;i++){try{if((await fetch(base+"/ru")).ok){ready=true;break}}catch{} await new Promise(r=>setTimeout(r,300))}
  assert.ok(ready);
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??"msedge"});
  const context=await browser.newContext();
  const requests=[];
  await context.route(/^https:\/\//,route=>{
    const host=new URL(route.request().url()).hostname;
    // No real analytics call is allowed to leave Chromium in this test.
    if(["www.googletagmanager.com","mc.yandex.ru"].includes(host)){requests.push(host);return route.fulfill({status:200,contentType:"application/javascript",body:"/* isolated QA */"});}
    return route.abort();
  });
  const page=await context.newPage();
  await page.goto(base+"/ru?utm_source=synthetic");
  await page.getByRole("button",{name:"Разрешить аналитику"}).waitFor();
  assert.equal(await page.evaluate(()=>sessionStorage.getItem("eshsire_ru_attribution_v1")),null);
  assert.deepEqual(requests,[]);
  await page.getByRole("button",{name:"Разрешить аналитику"}).click();
  await page.waitForFunction(()=>typeof window.gtag==="function"&&typeof window.ym==="function");
  assert.ok(requests.includes("www.googletagmanager.com")&&requests.includes("mc.yandex.ru"));
  assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("eshsire_ru_attribution_v1")).utm_source),"synthetic");
  const count=requests.length;
  await page.getByRole("button",{name:"Отозвать согласие на аналитику"}).click();
  await page.getByRole("button",{name:"Разрешить аналитику"}).waitFor();
  assert.equal(requests.length,count);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem("eshsire_ru_attribution_v1")),null);
  assert.equal(await page.evaluate(()=>typeof window.gtag), "undefined");
  console.log("RU GA4, Metrica, attribution: consent then revocation passed (network intercepted)");
} finally {await browser?.close();server.kill();}
