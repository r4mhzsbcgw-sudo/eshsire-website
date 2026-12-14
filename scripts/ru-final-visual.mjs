import {spawn,execFileSync} from "node:child_process";
import {mkdir,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {fixture,synthetic} from "../services/ru-leads/test.mjs";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??"playwright");
const root="artifacts/ru-final-visual";
await mkdir(root,{recursive:true});
const f=await fixture();
const base="http://127.0.0.1:3192";
const app=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3192"],{stdio:"ignore"});
let browser;
try {
  let ready=false;
  for(let i=0;i<50;i++){
    try{if((await fetch(base+"/ru")).ok){ready=true;break}}catch{}
    await new Promise(r=>setTimeout(r,300));
  }
  assert.ok(ready);
  execFileSync(process.execPath,["scripts/audit-ru-release.mjs",base],{stdio:"inherit",env:{...process.env,RU_AUDIT_OUTPUT:root+"/seo.json"}});
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??"msedge"});
  const results=[];
  for(const [kind,w,h] of [["desktop",1440,900],["laptop",1366,768],["tablet",768,1024],["mobile",390,844]]) {
    const context=await browser.newContext({viewport:{width:w,height:h},reducedMotion:"reduce"});
    await context.route(/^https?:\/\//,r=>/^(http:\/\/127\.0\.0\.1:)/.test(r.request().url())?r.continue():r.abort());
    const p=await context.newPage();
    p.setDefaultTimeout(12000);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.name));
    const shot=async key=>{
      await p.evaluate(async()=>{await document.fonts.ready});
      const metrics=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,lang:document.documentElement.lang,h1s:document.querySelectorAll("h1").length}));
      assert.equal(metrics.overflow,false,kind+"/"+key);assert.equal(metrics.lang,"ru");assert.equal(metrics.h1s,1);
      await p.screenshot({path:`${root}/${kind}-${key}.png`,fullPage:true,animations:"disabled"});
      results.push({kind,key,...metrics});
    };
    for(const [key,route] of [["home","/ru"],["spc","/ru/spc-flooring"],["wholesale","/ru/spc-flooring-for-distributors"],["lvt","/ru/lvt-flooring"],["contact","/ru/contact?product=lvt-flooring"]]) {
      const response=await p.goto(base+route);
      assert.equal(response.status(),200);
      await shot(key);
      if(kind==="mobile"&&key==="home") await p.screenshot({path:root+"/mobile-navigation.png",animations:"disabled"});
    }
    await p.goto(f.cfg.origin+"/?product=lvt");
    await shot("form");
    for(const k of ["company","country","contact","destination","quantity"]) await p.locator(`[name="${k}"]`).fill(synthetic[k]);
    await p.locator('[name="thickness"]').selectOption("6");
    await p.locator('[name="installation"]').selectOption("dryback");
    await p.locator('[name="layer"]').selectOption("0.3");
    await p.locator('[name="acknowledged"]').check();
    await p.route("**/api/leads",r=>r.fulfill({status:503,json:{ok:false,code:"unavailable"}}),{times:1});
    await p.getByRole("button",{name:"Отправить заявку"}).click();
    await p.getByText("Сохранение не подтверждено.",{exact:false}).waitFor();
    assert.equal(await p.locator('[name="contact"]').inputValue(),synthetic.contact);
    await shot("form-failure-retry");
    await p.getByRole("button",{name:"Отправить заявку"}).click();
    await p.getByText("Тестовая заявка сохранена.",{exact:false}).waitFor();
    await shot("form-success");
    assert.deepEqual(errors,[]);
    await context.close();
  }
  await writeFile(root+"/visual-results.json",JSON.stringify(results,null,2));
  console.log(JSON.stringify({views:results.length+1,scope:"local build + synthetic PostgreSQL",path:root}));
} finally {await browser?.close();app.kill();await f.close();}
