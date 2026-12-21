import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??"playwright");
const base=new URL(process.argv[2]??"https://localhost:3443");
const certificate=process.argv[3];
const publicQA=base.hostname==="ru-test.eshsire.com";
const publicRU=base.hostname==="ru.eshsire.com";
const dir=publicQA?"artifacts/ru-public-qa":publicRU?"artifacts/ru-public-locked":"artifacts/ru-origin";
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL,
  ...(process.env.RU_QA_DIRECT==="1"?{args:["--no-proxy-server"]}:{})});
const result=[];
try{
  for(const width of [1440,390]){
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce",
      ...(certificate?{clientCertificates:[]}:{}),ignoreHTTPSErrors:false});
    // The local fixture certificate must be trusted by the runner, never bypass TLS validation.
    const analyticsRequests=[];
    await context.route(/^https?:\/\//,route=>{
      const url=new URL(route.request().url());
      if(/(^|\.)(googletagmanager\.com|google-analytics\.com|mc\.yandex\.ru|metrika\.yandex\.ru)$/.test(url.hostname))analyticsRequests.push(url.hostname);
      return url.origin===base.origin?route.continue():route.abort();
    });
    const page=await context.newPage(); const errors=[];page.on("pageerror",e=>errors.push(e.message));
    for(const path of ["/ru","/ru/spc-flooring","/ru/spc-flooring-for-distributors","/ru/lvt-flooring","/ru/wall-panels","/ru/contact","/ru/blog"]){
      const r=await page.goto(new URL(path,base).href,{waitUntil:"networkidle"});
      assert.equal(r.status(),200);assert.match(r.headers()["x-robots-tag"]??"",/noindex/);
      assert.equal(await page.locator("h1").count(),1);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
      for(const img of await page.locator("main img").all()){
        await img.evaluate(async node=>{node.loading="eager";await node.decode()});
        const src=await img.evaluate(node=>node.currentSrc);
        assert.equal(new URL(src).origin,base.origin);
      }
      const assets=await page.locator("script[src],link[rel=stylesheet]").evaluateAll(xs=>xs.map(x=>x.src??x.href));
      for(const url of assets)assert.equal(new URL(url).origin,base.origin);
      const links=await page.locator("main a[href]").evaluateAll(xs=>xs.map(x=>x.href));
      for(const href of links){
        const url=new URL(href);
        if(/^https?:$/.test(url.protocol)&&url.pathname.startsWith("/ru"))assert.equal(url.origin,base.origin,"RU navigation leaves local origin");
      }
      assert.ok(await page.locator('a[href="mailto:jason@eshsiregroup.com"]').count()>0);
      const file=`${width}-${path.replaceAll("/","_")}.jpg`;
      await page.screenshot({path:dir+"/"+file,fullPage:true});
      result.push({url:page.url(),width,file});
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(analyticsRequests,[],"locked origin attempted analytics requests");
    await context.close();
  }
}finally{await browser.close()}
await writeFile(dir+"/results.json",JSON.stringify({sha:process.env.RU_DEPLOYED_SHA??execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),source:publicQA?"public-qa-HTTPS":publicRU?"public-ru-locked-HTTPS":"local-compose-caddy-TLS",result},null,2));
console.log("RU origin: browser navigation, decoded images, scripts/styles and sales fallback passed");
