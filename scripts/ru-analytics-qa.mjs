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
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??(process.platform==="win32"?"msedge":undefined)});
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
  // Replace only the in-browser queues. All receipt responses remain synthetic.
  await page.evaluate(()=>{
    window.__qaEvents=[];
    window.gtag=(...args)=>window.__qaEvents.push(["ga",...args]);
    window.ym=(...args)=>window.__qaEvents.push(["ym",...args]);
  });
  await page.locator('a[href="mailto:jason@eshsiregroup.com"]').first().evaluate(a=>a.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true})));
  assert.equal(await page.evaluate(()=>window.__qaEvents.filter(x=>x.includes("generate_lead")||x.includes("lead_submit_success")).length),0);
  for(const scenario of ["failure","duplicate","test","first"]){
    const form=page.locator("#get-quote form");
    for(const [field,value] of Object.entries({name:"Synthetic QA",email:"qa@example.invalid",country:"QA",message:scenario==="test"?"[TEST] controlled QA":"Controlled QA"}))
      await form.locator(`[name="${field}"]`).fill(value);
    await form.locator('[name="customerType"]').selectOption("distributor");
    await form.locator('[name="productInterest"]').selectOption("spc-flooring");
    await page.route("**/api/inquiries",r=>r.fulfill({status:scenario==="failure"?503:200,json:scenario==="failure"?{ok:false,userMessage:"delivery_failed"}:{ok:true,userMessage:"success",received:scenario!=="duplicate",duplicate:scenario==="duplicate",test:scenario==="test",conversionEligible:scenario==="first"}}),{times:1});
    await form.locator('button[type="submit"]').click();
    if(scenario==="failure")await form.locator('[role="alert"]').waitFor();
    else {await form.waitFor({state:"detached"});await page.locator("#get-quote button").click();}
    const events=await page.evaluate(()=>window.__qaEvents);
    assert.equal(events.filter(x=>x[0]==="ga"&&x[2]==="generate_lead").length,scenario==="first"?1:0);
    assert.equal(events.filter(x=>x[0]==="ym"&&x[3]==="lead_submit_success").length,scenario==="first"?1:0);
    assert.doesNotMatch(JSON.stringify(events),/qa@example|Controlled QA|Synthetic QA/);
  }
  const count=requests.length;
  await page.getByRole("button",{name:"Отозвать согласие на аналитику"}).click();
  await page.getByRole("button",{name:"Разрешить аналитику"}).waitFor();
  assert.equal(requests.length,count);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem("eshsire_ru_attribution_v1")),null);
  assert.equal(await page.evaluate(()=>typeof window.gtag), "undefined");
  console.log("RU consent, no contact conversion, failure/duplicate/test exclusion, one first-receipt goal and revocation passed (network intercepted)");
} finally {await browser?.close();server.kill();}
