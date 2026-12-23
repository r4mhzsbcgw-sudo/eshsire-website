import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE??"playwright");
const base="http://127.0.0.1:3194",dir="artifacts/sitewide-board-qa/acquisition";
const sha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
const app=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3194"],{stdio:"ignore",env:{...process.env,VERCEL_ENV:"development",RU_ANALYTICS_APPROVED:"0",RU_LEAD_ENTRY_APPROVED:"0"}});
let browser;
await mkdir(dir,{recursive:true});
const checks=[];
try{
  for(let i=0;i<50;i++){try{if((await fetch(base+"/en/blog")).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??(process.platform==="win32"?"msedge":undefined)});
  for(const width of [1440,390]){
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
    await context.route(/^https?:\/\//,r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
    const page=await context.newPage();
    const runtimeErrors=[];page.on("pageerror",e=>runtimeErrors.push(e.message));
    for(const locale of ["en","ru","ar"]){
      await page.goto(base+"/"+locale+"/blog");
      const article=await page.locator('main a[href^="/'+locale+'/blog/"]').first().getAttribute("href");
      assert.ok(article);
      await page.goto(base+article);
      const quote=await page.locator("[data-article-procurement] a[href*='/contact?']").first().getAttribute("href");
      assert.equal(new URL(quote,base).searchParams.get("article"),article.split("/").pop());
      await page.goto(base+quote);
      const form=page.locator("form[data-inquiry-form]");
      const expectedProduct=new URL(quote,base).searchParams.get("product");
      assert.equal(await form.locator("[name=productInterest]").inputValue(),expectedProduct);
      for(const [key,value] of Object.entries({name:"Synthetic",country:"QA",email:"qa@example.invalid",message:"[TEST] local intercepted only"}))await form.locator("[name="+key+"]").fill(value);
      await form.locator("[name=customerType]").selectOption("distributor");
      let payload;
      await page.route("**/api/inquiries",async route=>{
        payload=route.request().postDataJSON();
        await route.fulfill({status:503,json:{ok:false,userMessage:"delivery_failed"}});
      },{times:1});
      await form.locator("button[type=submit]").click();
      await form.locator("[role=alert]").waitFor();
      assert.equal(payload.sourcePage,article);
      assert.equal(await form.locator("[name=message]").inputValue(),"[TEST] local intercepted only");
      assert.ok(await form.locator('[role=alert] a[href^="mailto:"]').count());
      assert.ok(await form.locator("details").count());
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      const file=locale+"-"+width+"-article-inquiry-failure.jpg";
      await page.screenshot({path:dir+"/"+file,fullPage:true,type:"jpeg",quality:75});
      checks.push({locale,width,sha,url:base+quote,sourceArticle:article,product:expectedProduct,receipt:"INTERCEPTED_FAILURE",screenshot:file});
    }
    await page.goto(base+"/en/blog?page=2");
    assert.equal(await page.locator('[data-blog-pagination] a[aria-current="page"]').textContent(),"2");
    await page.locator('[data-blog-pagination] a[href="/en/blog"]').click();
    await page.waitForURL(base+"/en/blog");
    assert.equal(new URL(page.url()).search,"");
    const contact=await fetch(base+"/en/contact?article=not-a-public-article&product=lvt-flooring");
    assert.equal(contact.status,200);
    assert.doesNotMatch(await contact.text(),/"sourcePage":"\/en\/blog\/not-a-public-article"/);
    for(const query of ["0","-1","99999","bad","2&page=3"]){
      const r=await fetch(base+"/en/blog?page="+query);
      assert.equal(r.status,404,"invalid archive "+query);
    }
    assert.deepEqual(runtimeErrors,[]);
    await context.close();
  }
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto(base+"/en/blog?page=2");
  assert.equal(await page.locator('main a[href^="/en/blog/"]').count(),24);
  assert.equal(await page.locator('[data-blog-pagination] a').count(),11);
  await context.close();
  await writeFile(dir+"/journeys.json",JSON.stringify({sha,environment:"LOCAL_BUILD",checks,noJavascriptArchive:true,invalidPagination404:true,untrustedAttributionRejected:true},null,2));
  console.log("Acquisition journeys: 6 locale/viewport tests, attribution, failure retention, no-JS archives and invalid page checks passed");
}finally{await browser?.close();app.kill()}
