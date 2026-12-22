import assert from "node:assert/strict";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL, args:["--no-proxy-server"]});
const mode = process.argv[2] ?? "public";
const flowsOnly=process.argv.includes("--flows-only");
const origins = mode === "public" ? [["https://www.eshsire.com","en"],["https://ru.eshsire.com","ru"]] : [[new URL(mode).origin,"en"],[new URL(mode).origin,"ru"]];
const paths = [["spc-flooring","spc-flooring"],["lvt-flooring","lvt-flooring"],["wall-panels","wall-panels"],["wall-panels","pvc-ceiling","#pvc-ceiling"],["oem-service","oem"]];
const results=[];
try {
  for (const [origin,locale] of origins) {
    if(flowsOnly&&locale!=="en")continue;
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
    let responseMode="failure", intercepted=0,lastPayload=null;
    const external=new Set();
    await ctx.route("**/*", async route=>{
      const req=route.request(),u=new URL(req.url());
      if(u.origin!==origin){external.add(u.hostname);return route.abort();}
      if(!["GET","HEAD"].includes(req.method())) {
        if(u.pathname!=="/api/inquiries")return route.abort();
        intercepted++;
        lastPayload=req.postDataJSON();
        const received=responseMode==="first"||responseMode==="test";
        return route.fulfill({status:responseMode==="failure"?503:200,contentType:"application/json",body:JSON.stringify({ok:responseMode!=="failure",userMessage:responseMode==="failure"?"delivery_failed":"success",received,duplicate:responseMode==="repeat",conversionEligible:responseMode==="first",id:"isolated-fixture"})});
      }
      return route.continue();
    });
    let page=await ctx.newPage();
    for(const [path,product,anchor] of paths){
      if(flowsOnly)break;
      const url=`${origin}/${locale}/${path}?utm_source=qa_only&utm_medium=cpc&utm_campaign=readiness${anchor??""}`;
      const res=await page.goto(url,{waitUntil:"domcontentloaded"});
      assert.equal(res.status(),200,url);
      await page.locator("main h1").waitFor();
      if(mode!=="public"&&locale==="en"&&product==="spc-flooring"){
        assert.equal(await page.evaluate(()=>sessionStorage.getItem('eshsire_global_ad_source_v1')),null);
        await page.getByRole('button',{name:'Allow campaign attribution'}).click();
        assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('eshsire_global_ad_source_v1')).utm_source),'qa_only');
      }
      const hrefs=await page.locator(`main a[href*="/${locale}/contact"]`).evaluateAll(xs=>xs.map(a=>a.getAttribute("href")));
      assert.ok(hrefs.length,url+" missing contact CTA");
      const matched=hrefs.find(x=>x.includes(`product=${product}`)), target=matched??hrefs[0];
      const link=page.locator(`main a[href=${JSON.stringify(target)}]`).first();
      await link.click({timeout:12000});
      await page.waitForURL(u=>u.pathname===`/${locale}/contact`,{timeout:15000});
      const form=page.locator("form[data-inquiry-form]");
      const closed=page.locator("[data-ru-intake-closed]");
      await Promise.race([form.waitFor({timeout:12000}),closed.waitFor({timeout:12000})]);
      const available=await form.count()>0;
      const row={origin,locale,path,cta:target,matchedProduct:!!matched,form:available?"open":"closed",prefill:available?await form.locator('[name=productInterest]').inputValue():null,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)};
      results.push(row);console.error(JSON.stringify(row));
      if(mode!=="public") {assert.equal(row.prefill,product);assert.equal(row.overflow,false);}
      if(mode!=="public"&&locale==="en"&&product==="spc-flooring"){
        responseMode="test";
        for(const [name,value] of Object.entries({name:'[TEST] Attribution fixture',email:'qa@example.invalid',country:'QA',message:'[TEST] source fixture'}))await form.locator(`[name=${name}]`).fill(value);
        await form.locator('[name=customerType]').selectOption('distributor');
        await form.locator('button[type=submit]').click();await form.waitFor({state:'detached'});
        assert.equal(lastPayload.attributionConsent,true);assert.equal(lastPayload.attribution.utm_source,'qa_only');assert.equal(lastPayload.attribution.utm_campaign,'readiness');
        await page.getByRole('button',{name:'Withdraw permission'}).click();assert.equal(await page.evaluate(()=>sessionStorage.getItem('eshsire_global_ad_source_v1')),null);
      }
    }
    if(locale==="en"){
      for(const [,product] of paths)for(const status of ["first","failure","repeat","test"]){
        responseMode=status;
        await page.close(); page=await ctx.newPage();
        await page.goto(`${origin}/en/contact?product=${product}#quote-form`,{waitUntil:"domcontentloaded"});
        const form=page.locator("form[data-inquiry-form]"); await form.waitFor();
        await page.evaluate(()=>{window.__qaConversions=[];window.gtag=(...args)=>{if(args[0]==="event"&&args[1]==="generate_lead")window.__qaConversions.push(args[1])};});
        await form.locator('[name=name]').fill(status==="test"?"[TEST] Fixture":"Fixture");
        await form.locator('[name=company]').fill("QA Fixture");
        await form.locator('[name=email]').fill("qa@example.invalid");
        await form.locator('[name=country]').fill("QA");
        await form.locator('[name=customerType]').selectOption("distributor");
        assert.equal(await form.locator('[name=productInterest]').inputValue(),product);
        await form.locator('[name=message]').fill(status==="test"?"[TEST] no real submission":"Offline fixture");
        const before=intercepted;
        await form.locator('button[type=submit]').click();
        if(status==="failure") await form.locator('[role=alert]').waitFor();
        else await form.waitFor({state:"detached"});
        assert.equal(intercepted-before,1);
        const row={origin,product,simulated:status,generateLead:await page.evaluate(()=>window.__qaConversions.length+(window.dataLayer??[]).filter(x=>x[0]==="event"&&x[1]==="generate_lead").length),externalSent:0}; results.push(row);console.error(JSON.stringify(row));
        if(mode!=="public") assert.equal(row.generateLead,status==="first"?1:0);
      }
    }
    results.push({origin,externalBlocked:[...external],interceptedPosts:intercepted});
    await ctx.close();
  }
} finally { await browser.close(); }
console.log(JSON.stringify(results,null,2));
