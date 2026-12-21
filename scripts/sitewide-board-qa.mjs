import { spawn, execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { fixture, synthetic } from "../services/ru-leads/test.mjs";
import { disallowedClaims } from "./public-claims-qa.mjs";
import { manufacturerDescription, manufacturerPosition, manufacturingExperience } from "../src/config/manufacturer.ts";
import lvt from "../services/ru-leads/lvt-options.json" with { type: "json" };
import { APPLICATION_SLUGS } from "../src/config/projectApplications.ts";
import { localizedSearchCopy } from "../src/lib/search-copy.ts";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const dir = "artifacts/sitewide-board-qa";
const base = "http://127.0.0.1:3198";
const localeList = ["en","zh","ar","de","es","fr","he","id","it","ja","ko","pt","ru","th","tr","vi"];
const viewports = [["desktop",1440,900],["laptop",1366,768],["tablet",768,1024],["mobile",390,844]];
const commit = execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
const indexedLocales = ["en","zh","es","fr","ar","ru"];
const applicationRoutes = APPLICATION_SLUGS.map(slug => slug==="mixed-container-spc-wall-panels"?"/mixed-container-spc-flooring-wall-panels":"/applications/"+slug);
const routeNames = {home:"",products:"#product-categories",spc:"/spc-flooring",specs:"/spc-flooring/specs",
  wholesale:"/spc-flooring-for-distributors",lvt:"/lvt-flooring",wall:"/wall-panels",pvc:"/wall-panels#pvc-ceiling",
  accessories:"/accessories",oem:"/oem-service",about:"/about",factory:"/factory",factoryGallery:"/factory#factory-gallery",
  lvtSpecs:"/lvt-flooring#lvt-specifications",spcTechnical:"/spc-flooring#spc-technical",
  contact:"/contact#quote-form",privacy:"/privacy",blog:"/blog",certifications:"/certifications"};
const common = ["home","spc","specs","lvt","wall","pvc","accessories","oem","about","factory","contact","blog","certifications"];
const key = ["home","products","spc","specs","lvt","wholesale","wall","pvc","accessories","oem","about","factory","contact","blog","certifications"];
const detail = ["factoryGallery","lvtSpecs","spcTechnical"];
const ruKey = [...key,...detail,"privacy"];
const mainSections=["#product-categories","#supply-scenarios","#factory-gallery","#production-tracking","#get-quote"];
const results = [];
const problems = [];
const links = new Set();
await mkdir(dir,{recursive:true});

const app=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3198"],{
  stdio:"ignore",env:{...process.env,VERCEL_ENV:"development",RU_LEAD_ENTRY_APPROVED:"0",RU_ANALYTICS_APPROVED:"0"},
});
const api = await fixture();
let browser;
try {
  let ready=false;
  for(let attempt=0;attempt<50&&!ready;attempt++){
    try{ready=(await fetch(base+"/ru")).ok}catch{}
    if(!ready)await new Promise(r=>setTimeout(r,250));
  }
  assert.ok(ready,"local website did not start");
  // Never hand traffic to external providers or use their credentials.
  const validOrigins=new Set([base,api.cfg.origin]);
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL ?? (process.platform==="win32" ? "msedge" : undefined)});
  const inspect = async ([viewport,width,height], check, doForm) => {
    const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
    await context.route(/^https?:\/\//,r=>validOrigins.has(new URL(r.request().url()).origin)?r.continue():r.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    const record=async(locale,name,path,origin=base,save=true) => {
      errors.length=0;
      try {
        const response=path ? await page.goto(origin+path,{waitUntil:"domcontentloaded"}) : null;
        assert.ok(!response || response.status()===200,`HTTP ${response?.status()}`);
        if(path?.includes("#")) {
          const id=path.split("#")[1];
          const anchor=page.locator(`[id="${id}"]`).first();
          await anchor.scrollIntoViewIfNeeded();
        }
        await page.evaluate(async()=>{await document.fonts.ready});
        // Wait for initial Framer Motion transitions before reviewing pixels.
        if(save) await page.waitForTimeout(350);
        const data=await page.evaluate(()=>({
          title:document.title,
          lang:document.documentElement.lang,
          overflow:document.documentElement.scrollWidth>innerWidth+1,
          h1:document.querySelectorAll("h1").length,
          text:[
            document.body.innerText,document.title,
            ...Array.from(document.querySelectorAll("img[alt]"),x=>x.alt),
            ...Array.from(document.querySelectorAll('meta[name="description"],meta[property^="og:"]'),x=>x.content),
            ...Array.from(document.querySelectorAll('script[type="application/ld+json"]'),x=>x.textContent),
          ].join("\n"),
          canonical:document.querySelector('link[rel="canonical"]')?.href??null,
          hrefs:Array.from(document.querySelectorAll("main a[href]"),a=>a.href),
          publicContactLinks:Array.from(document.querySelectorAll("a[href]"),a=>a.getAttribute("href")).filter(x=>/^(mailto:|tel:)|whatsapp\.com|wa\.me\//i.test(x)),
          brand:document.querySelector("footer [data-manufacturer-position]")?.textContent.trim(),
          experience:document.querySelector("footer [data-manufacturing-experience]")?.textContent.trim(),
          language:document.querySelector("header select")?.value,
          description:document.querySelector('meta[name="description"]')?.content,
          organizations:Array.from(document.querySelectorAll('script[type="application/ld+json"]')).flatMap(el=>{
            try { return JSON.parse(el.textContent)["@graph"]??[]; } catch { return []; }
          }).filter(node=>node["@type"]==="Organization"),
        }));
        assert.equal(data.lang.toLowerCase().split("-")[0],locale);
        assert.equal(data.overflow,false,"horizontal overflow");
        assert.equal(data.h1,1,"expected one H1");
        for(const [rule,pattern] of Object.entries(disallowedClaims)){
          assert.doesNotMatch(data.text+"\n"+data.publicContactLinks.join("\n"),pattern,`unapproved public content: ${rule}`);
        }
        assert.ok(!data.publicContactLinks.some(href=>href!=="https://wa.me/8615313057097" && /^(?:tel:)|whatsapp\.com|wa\.me\//i.test(href)),"unverified outgoing contact link");
        if(origin===base){
          assert.ok(data.publicContactLinks.includes("https://wa.me/8615313057097"),"approved WhatsApp missing");
          assert.ok(data.publicContactLinks.includes("mailto:jason@eshsiregroup.com"),"approved sales email missing");
          assert.equal(data.brand,manufacturerPosition[locale]);
          assert.equal(data.experience,manufacturingExperience[locale]);
          assert.equal(data.language,locale,"language selector mislabels active locale");
          assert.ok(data.organizations.some(org=>org.name==="ESHSIRE" && org.description===manufacturerDescription(locale)
            && org.email==="jason@eshsiregroup.com" && !org.telephone && !org.address),"visible and structured manufacturer identity diverged");
          const checkPhotos=async(selector,count)=>{
            const imgs=page.locator(selector);
            assert.equal(await imgs.count(),count,`wrong image count: ${selector}`);
            for(const img of await imgs.all()) await img.evaluate(async node=>{
              node.loading="eager";
              await node.decode();
              if(!node.naturalWidth) throw Error("image did not decode: "+node.currentSrc);
            },{},{timeout:12000});
          };
          if(name==="home") {
            assert.equal(data.description,localizedSearchCopy(locale,"")?.[1] ?? manufacturerDescription(locale),"home SEO description differs from selected copy");
            for(const section of mainSections) assert.equal(await page.locator(section).count(),1,`missing homepage module ${section}`);
            assert.deepEqual(await page.locator("[data-product-category]").evaluateAll(cards=>cards.map(c=>c.dataset.productCategory)),
              ["spc","lvt","wpc","wall-panel-series","pvc","accessories"]);
            const stats=await page.locator("[data-factory-stat-label]").allTextContents();
            assert.equal(new Set(stats).size,4);
            if(locale!=="en") {
              assert.doesNotMatch(stats.join(" "), /Manufacturing Experience|Batch Quality Checks|International Export Support|Private Label & Custom Packaging/);
              const navigation=await page.locator("header a, footer a").allTextContents();
              assert.ok(!navigation.some(x=>/^(Accessories|Factory|Request Quote)$/.test(x.trim())),`unexpected English navigation: ${locale}`);
            }
            assert.equal(await page.locator("html").getAttribute("dir"),["ar","he"].includes(locale)?"rtl":"ltr");
            await checkPhotos("[data-factory-hero]",1);
            assert.match(await page.locator("[data-factory-hero]").getAttribute("src"),/homepage-hero-01-factory/);
            assert.equal(await page.locator("main video").count(),0,"homepage must not include an unrequested video");
            assert.equal(await page.locator('main a[data-contact-location="final_cta_whatsapp"]').count(),1);
            assert.equal(await page.locator('#get-quote form[data-inquiry-form] [name="productInterest"]').count(),1);
          }
          if(name==="products") {
            await checkPhotos("[data-product-category] img",6);
            assert.equal(await page.locator("[data-category-illustration] svg").count(),0);
            for (const [category,asset] of [["lvt","01-lvt-plank-flex-sample.webp"],["wall-panel-series","02-wall-panel-warm-wood-interior.webp"]]) {
              const card=page.locator(`[data-product-category="${category}"]`);
              assert.ok((await card.locator("img").getAttribute("src")).includes(asset));
              assert.ok((await card.locator("img").getAttribute("alt"))?.trim());
            }
            const sizes=await page.locator("[data-product-category]").evaluateAll(items=>items.map(i=>{const r=i.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)].join("x")}));
            assert.equal(new Set(sizes).size,1,"product cards have inconsistent dimensions");
          }
          if(name==="factory") {
            await checkPhotos("#factory-gallery img",4);
            assert.equal(await page.locator('video[src="/videos/factory-production-excerpt.mp4"]').count(),0);
          }
          if(name==="wall") {
            assert.equal(await page.locator("[data-wall-material]").count(),5);
            await checkPhotos("[data-wall-material] img",3);
            const series='main img[src*="wall-panel-series"]';
            await checkPhotos(series,6); // One hero plus the approved five-photo gallery.
            const files=await page.locator(series).evaluateAll(items=>items.map(img=>decodeURIComponent(img.getAttribute("src")).split("/").pop().split("&")[0]));
            assert.equal(new Set(files).size,5);
            assert.equal(files[0],"02-wall-panel-warm-wood-interior.webp");
            assert.equal(await page.locator("#bamboo-fiber, #carbon-crystal").count(),2);
          }
          if(locale==="ru" && ["wall","pvc","accessories","oem","about","factory","spc"].includes(name)){
            assert.match(await page.locator("main h1").innerText(),/\p{Script=Cyrillic}/u,"untranslated Russian product H1");
          }
          if(name==="spc") assert.equal(await page.locator("#spc-technical dl > div").count(),4);
          if(name==="contact" && indexedLocales.includes(locale)) {
            const unnamed=await page.locator("form[data-inquiry-form] input:not([name=website]), form[data-inquiry-form] select, form[data-inquiry-form] textarea").evaluateAll(items=>items.filter(item=>!item.getAttribute("aria-label")?.trim() || !item.closest("label")).map(item=>item.name));
            assert.deepEqual(unnamed,[],"quote fields need persistent accessible labels");
          }
          if(name==="blog" && indexedLocales.includes(locale)) {
            if(locale==="es") assert.match(await page.locator("main h1").innerText(),/Guías de compra/,"Spanish blog heading must not inherit English");
            const nav=page.locator("[data-procurement-navigation]");
            assert.equal(await nav.count(),1,"missing blog buyer navigation");
            const hrefs=await nav.locator("a").evaluateAll(items=>items.map(item=>item.getAttribute("href")));
            for(const target of ["/spc-flooring","/spc-flooring/specs","/lvt-flooring","/wall-panels","/oem-service","/factory","/contact#quote-form"])
              assert.ok(hrefs.includes("/"+locale+target),"missing localized buyer navigation: "+target);
          }
          if(name.startsWith("application-") && ["fr","ar"].includes(locale)) {
            const article=page.locator(`article[data-application-language="${locale}"]`);
            assert.equal(await article.count(),1,"application body language");
            assert.equal(await article.locator("h2").count(),8,"application sections missing");
            assert.doesNotMatch(await article.innerText(),/Request Solution Quote|Recommended Product Options|How Eshsire Supports This Scenario/);
          }
          if(locale==="it" && name==="home") {
            assert.ok(await page.getByRole("link",{name:"Richiedi un preventivo",exact:true}).count(),"Italian quotation CTA missing");
            assert.doesNotMatch(data.text,/\bRequest Quote\b/u,"English quotation fallback on Italian home");
          }
          if(locale==="it" && name==="contact") assert.doesNotMatch(data.text,/\bGet a Quote\b/iu,"English quotation fallback in Italian form");
          if(name==="lvt") {
            assert.deepEqual(await page.locator("[data-installation]").evaluateAll(items=>items.map(x=>x.dataset.installation)),lvt.installations.map(x=>x.id));
            if(locale==="ru") assert.ok(lvt.installations.every(({label})=>data.text.includes(label)));
            for(const values of [lvt.thicknesses,lvt.wearLayerExamples]) {
              const expected=values.map(x=>new Intl.NumberFormat(locale).format(Number(x))).join(" / ");
              assert.ok(data.text.includes(expected+" mm"),"independent LVT data missing");
            }
            if(indexedLocales.includes(locale)) {
              assert.equal(await page.locator("[data-lvt-buying-guide] h2").count(),locale==="ru"?5:4);
              assert.ok(await page.locator("[data-product-detail=lvt] details").count()>=3);
              assert.match(data.text,/"@type":"FAQPage"/);
            }
            assert.equal(await page.locator("[data-product-detail=lvt] figure svg").count(),0,"obsolete LVT illustration");
            const images=page.locator("[data-product-detail=lvt] img");
            assert.equal(await images.count(),7);
            assert.equal(new Set(await images.evaluateAll(items=>items.map(img=>img.getAttribute("src").split("&")[0]))).size,7);
            for(const img of await images.all()){
              assert.match(await img.getAttribute("src"),/products%2Flvt%2F|\/products\/lvt\//);
              assert.ok((await img.getAttribute("alt"))?.trim());
              await img.evaluate(async node=>{node.loading="eager";await node.decode()});
            }
          }
        }
        assert.deepEqual(errors,[],"JavaScript page errors");
        if(origin===base && !path?.includes("#") && path!=="/ru/privacy") {
          assert.ok(data.canonical?.startsWith("https://www.eshsire.com/"),"missing official canonical");
        }
        if(origin===base && viewport==="mobile"){
          for(const href of data.hrefs){
            const target=new URL(href);
            if(target.origin===base && !target.pathname.startsWith("/api/") && !target.pathname.includes(".")){
              links.add(target.pathname);
            }
          }
        }
        const screenshot=save?`${viewport}-${locale}-${name}.jpg`:null;
        if(screenshot) {
          const capture={path:`${dir}/${screenshot}`,type:"jpeg",quality:78,animations:"disabled",timeout:15000};
          if(name==="products") await page.locator("#product-categories").screenshot(capture);
          else await page.screenshot(capture);
        }
        results.push({locale,viewport,width,height,commit,url:page.url(),source:"local-build",name,path:path??new URL(page.url()).pathname,status:"pass",screenshot,canonical:data.canonical});
      }catch(error){
        const detail=error.code==="ERR_ASSERTION" ? error.message.split("\n")[0] : error.message;
        problems.push({viewport,locale,name,path,detail});
      }
    };
    for(const [locale,names,save] of check) {
      for(const name of names) await record(locale,name,`/${locale}${routeNames[name]}`,base,save);
      if(viewport==="mobile" && locale==="en" && save){
        await page.goto(base+"/en");
        await page.locator("header summary").click();
        const menu=page.locator("header details nav");
        await menu.getByRole("link",{name:"Contact",exact:true}).click();
        await page.waitForURL(base+"/en/contact");
        assert.equal(await page.locator("header details").getAttribute("open"),null);
      }
      if((save && ["ru","en","zh","it"].includes(locale)) || (viewport==="mobile" && names.includes("blog"))){
        await page.goto(base+`/${locale}/blog`,{waitUntil:"domcontentloaded"});
        const article=await page.locator(`main a[href^="/${locale}/blog/"]`).first().getAttribute("href").catch(()=>null);
        if(article) await record(locale,"blog-article",article,base,save);
        else problems.push({viewport,locale,detail:"No accessible article from the blog index"});
      }
    }
    if(viewport==="mobile") for(const locale of indexedLocales) {
      for(const [i,path] of applicationRoutes.entries()) await record(locale,`application-${i+1}`,`/${locale}${path}`);
    }
    if(viewport==="mobile") {
      // Verify product-specific commercial paths on actual published articles, not synthetic data.
      for(const [path,products] of [
        ["/en/blog/wall-panel-payment-terms-order-control", ["wall-panels"]],
        ["/en/blog/spc-flooring-vs-lvt-wholesale-programs", ["spc-flooring","lvt-flooring"]],
        ["/ru/blog/wall-panel-project-documents", ["wall-panels"]],
        ["/fr/blog/4mm-vs-5mm-vs-6mm-spc-flooring", ["spc-flooring"]],
        ["/ar/blog/waterproof-spc-flooring-core-and-joints", ["spc-flooring"]],
      ]) {
        await page.goto(base+path,{waitUntil:"domcontentloaded"});
        const locale=path.split("/")[1];
        const nav=page.locator("[data-article-procurement]");
        assert.equal(await nav.count(),1,"article purchase paths missing: "+path);
        const links=await nav.locator("a").evaluateAll(items=>items.map(item=>item.getAttribute("href")));
        for(const product of products) {
          const productPath=product==="spc-flooring"?"/spc-flooring/specs":"/"+product;
          assert.ok(links.includes("/"+locale+productPath),"missing product path: "+path+" "+product);
          const quote="/"+locale+"/contact?product="+product+"&article="+encodeURIComponent(path.split("/").pop())+"#quote-form";
          assert.ok(links.includes(quote),"missing matching quote path: "+path+" "+product);
          await page.goto(base+quote,{waitUntil:"domcontentloaded"});
          assert.equal(await page.locator("form[data-inquiry-form] select[name=productInterest]").first().inputValue(),product,"quote product not preselected");
        }
      }
    }
    if(viewport==="mobile") {
      // Exercise Russian consent opt-in and revocation in a preview-like environment.
      // The local QA server has RU_ANALYTICS_APPROVED=0; consent must never load third-party analytics.
      const analyticsRequests=[];
      page.on("request",request=>{
        const host=new URL(request.url()).hostname.toLowerCase();
        if(host==="mc.yandex.ru" || host.endsWith(".googletagmanager.com") || host==="google-analytics.com") analyticsRequests.push(request.url());
      });
      await page.goto(base+"/ru",{waitUntil:"domcontentloaded"});
      const allow=page.getByRole("button",{name:"Разрешить аналитику",exact:true});
      await allow.waitFor({state:"visible"});
      await page.getByText("Статистика пока не активирована",{exact:false}).waitFor({state:"visible"});
      await allow.click();
      await page.getByRole("button",{name:"Отозвать согласие на аналитику",exact:true}).waitFor({state:"visible"});
      assert.equal(await page.evaluate(()=>localStorage.getItem("eshsire_ru_analytics_consent_v2")),"yes");
      assert.deepEqual(analyticsRequests,[],"analytics request sent before production activation");
      await page.getByRole("button",{name:"Отозвать согласие на аналитику",exact:true}).click();
      await page.getByRole("button",{name:"Разрешить аналитику",exact:true}).waitFor({state:"visible"});
      assert.equal(await page.evaluate(()=>localStorage.getItem("eshsire_ru_analytics_consent_v2")),"no");
      assert.deepEqual(analyticsRequests,[],"analytics request sent after consent revocation");
      results.push({locale:"ru",viewport,width,height,commit,source:"local-build",name:"analytics-consent-opt-in-revocation",status:"pass",screenshot:null});
    }
    if(doForm) {
      if(viewport==="mobile"){
        for(const [label,path,selector] of [["home","/ru","#get-quote"],["contact","/ru/contact","#quote-form"]]){
          await page.goto(base+path);
          const form=page.locator(`${selector} form[data-inquiry-form], form${selector}[data-inquiry-form]`);
          const draft="Synthetic Russian inquiry for QA only";
          await form.locator('[name="name"]').fill("Synthetic QA");
          await form.locator('[name="email"]').fill("qa@example.invalid");
          await form.locator('[name="country"]').fill("QA");
          await form.locator('[name="customerType"]').selectOption("distributor");
          await form.locator('[name="productInterest"]').selectOption("spc-flooring");
          await form.locator('[name="message"]').fill(draft);
          let simulated=0;
          const endpoint="**/api/inquiries";
          await page.route(endpoint,async r=>{
            simulated++;
            if(simulated===1) await r.fulfill({status:503,json:{ok:false,userMessage:"delivery_failed"}});
            else await r.fulfill({status:200,json:{ok:true,id:"synthetic-ru",received:true,userMessage:"success"}});
          });
          try {
            await form.locator('button[type="submit"]').click();
            const alert=page.locator(`${selector} [role="alert"]`);
            await alert.locator('a[href="mailto:jason@eshsiregroup.com"]').waitFor();
            assert.equal(await form.locator('[name="message"]').inputValue(),draft);
            await record("ru",`inquiry-${label}-mock-failure`,null);
            await form.locator('button[type="submit"]').click();
            await form.waitFor({state:"detached"});
            assert.equal(simulated,2);
            await record("ru",`inquiry-${label}-mock-success`,null);
          } finally {await page.unroute(endpoint);}
        }
      }
      // Intercept the standard form; never send a notification or call a real receiver.
      await page.goto(base+"/en/contact");
      const publicForm=page.locator("#quote-form");
      await publicForm.locator('[name="name"]').fill("Synthetic QA");
      await publicForm.locator('[name="email"]').fill("qa@example.invalid");
      await publicForm.locator('[name="country"]').fill("QA");
      await publicForm.locator('[name="customerType"]').selectOption("distributor");
      await publicForm.locator('[name="productInterest"]').selectOption("lvt-flooring");
      await publicForm.locator('[name="message"]').fill("Synthetic failure screenshot only");
      await page.route("**/api/inquiries",r=>r.fulfill({status:503,json:{ok:false,userMessage:"delivery_failed"}}),{times:1});
      await publicForm.locator('button[type="submit"]').click();
      await publicForm.getByText("Could not deliver your inquiry").waitFor();
      assert.equal(await publicForm.locator('[name="message"]').inputValue(),"Synthetic failure screenshot only");
      assert.equal(await publicForm.locator('[name="productInterest"]').inputValue(),"lvt-flooring");
      assert.deepEqual(await publicForm.locator('[role="alert"] a').evaluateAll(links => links.map(a => a.getAttribute("href"))),
        ["mailto:jason@eshsiregroup.com","https://wa.me/8615313057097"]);
      await publicForm.scrollIntoViewIfNeeded();
      await record("en","inquiry-email-fallback",null);

      // A 200 response for a discarded submission must not clear the buyer's draft.
      await page.route("**/api/inquiries",r=>r.fulfill({status:200,json:{ok:true,received:false,userMessage:"success",honeypot:true}}),{times:1});
      await publicForm.locator('[name="website"]').evaluate(input => { input.value="autofill"; });
      await publicForm.locator('button[type="submit"]').click();
      await publicForm.locator('button[type="submit"]:enabled').waitFor();
      assert.equal(await publicForm.locator('[name="website"]').inputValue(),"");
      assert.equal(await publicForm.locator('[name="message"]').inputValue(),"Synthetic failure screenshot only");

      await record("ru","intake","/?product=lvt",api.cfg.origin);
      const form=page.locator("form");
      const optionValues=field=>form.locator(`select[name="${field}"] option`).evaluateAll(items=>items.map(x=>x.value).filter(Boolean));
      assert.deepEqual(await optionValues("thickness"),lvt.thicknesses);
      assert.deepEqual(await optionValues("layer"),[...lvt.wearLayerExamples,"custom"]);
      assert.deepEqual(await optionValues("installation"),lvt.installations.map(({id})=>id));
      await form.locator('[name="installation"]').selectOption("loose-lay");
      await form.locator('[name="thickness"]').selectOption("2.5");
      await form.locator('[name="layer"]').selectOption("0.5");
      for(const field of ["company","country","contact","destination","quantity"])
        await form.locator(`[name="${field}"]`).fill(synthetic[field]);
      await form.locator('[name="acknowledged"]').check();
      await page.route("**/api/leads",r=>r.fulfill({status:503,json:{ok:false,code:"unavailable"}}),{times:1});
      await page.getByRole("button",{name:"Отправить заявку"}).click();
      await page.getByText("Сохранение не подтверждено.",{exact:false}).waitFor();
      assert.equal(await form.locator('[name="contact"]').inputValue(),synthetic.contact);
      await record("ru","intake-failure",null,api.cfg.origin);
      await page.getByRole("button",{name:"Отправить заявку"}).click();
      await page.getByText("Тестовая заявка сохранена.",{exact:false}).waitFor();
      await record("ru","intake-success",null,api.cfg.origin);
    }
    await context.close();
  };
  for(const size of viewports) {
    const [view]=size;
    const plans=[["en",[...key,...detail],true],["ru",ruKey,true],["zh",key,true],["it",key,true]];
    for(const l of localeList.filter(x=>!["en","ru","zh","it"].includes(x))) {
      plans.push([l,["home","products"],true]);
      if(view==="mobile") plans.push([l,common.filter(k=>k!=="home"),false]);
    }
    await inspect(size,plans,true);
  }
  const seo = await fetch(base+"/sitemap.xml").then(r=>r.text());
  const video=await fetch(base+"/videos/factory-production-excerpt.mp4",{headers:{Range:"bytes=0-63"}});
  assert.equal(video.status,206,"factory video does not support range requests");
  assert.equal((await video.arrayBuffer()).byteLength,64);
  const sitemap=[...seo.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
  const applicationChecks=[];
  for(const route of applicationRoutes) await Promise.all(localeList.map(async locale=>{
    const path=`/${locale}${route}`;
    try {
      const r=await fetch(base+path,{redirect:"manual"});
      assert.equal(r.status,200);
      const head=(await r.text()).split("</head>",1)[0].replace(/<script\b[\s\S]*?<\/script>/gi,"");
      const indexed=indexedLocales.includes(locale);
      assert.ok(head.includes(`rel="canonical" href="https://www.eshsire.com${path}"`));
      assert.equal(sitemap.includes(path),indexed);
      assert.equal(/<meta name="robots" content="noindex/.test(head),!indexed);
      const alternates=[...head.matchAll(/hrefLang="([^"]+)"/gi)].map(m=>m[1]).sort();
      assert.deepEqual(alternates,indexed?[...indexedLocales,"x-default"].sort():[]);
      if(indexed) for(const lang of indexedLocales) assert.ok(head.toLowerCase().includes(`hreflang="${lang}" href="https://www.eshsire.com/${lang}${route}"`));
      if(route.includes("/mixed-container-")) {
        const old=await fetch(base+`/${locale}/applications/mixed-container-spc-wall-panels`,{redirect:"manual"});
        assert.equal(old.status,indexed?301:200);
        if(indexed) assert.equal(new URL(old.headers.get("location"),base).pathname,path);
        else assert.match((await old.text()).split("</head>",1)[0],/<meta name="robots" content="noindex/);
      }
      applicationChecks.push({path,indexed,status:200});
    } catch(error){problems.push({path,detail:error.message});}
  }));
  const discovered=[...new Set([...links,...sitemap])].sort();
  let checked=0;
  for(let i=0;i<discovered.length;i+=10) await Promise.all(discovered.slice(i,i+10).map(async path=>{
    try{
      const r=await fetch(base+path,{signal:AbortSignal.timeout(30000)});
      if(sitemap.includes(path)) assert.equal(r.url,base+path,"sitemap URL redirected");
      assert.equal(r.status,200,`HTTP ${r.status}`);
      const body=await r.text();
      if(sitemap.includes(path)) {
        const published=body.split("</head>",1)[0].replace(/<script\b[\s\S]*?<\/script>/gi,"");
        assert.ok(published.includes(`href="https://www.eshsire.com${path}"`),"official URL missing from document head");
        for(const [rule,pattern] of Object.entries(disallowedClaims)){
          assert.doesNotMatch(published,pattern,`unapproved metadata: ${rule}`);
        }
      }
      checked++;
    }catch(error){problems.push({path,detail:error.message.split("\n")[0]});}
  }));
  const qaEnv={...process.env,RU_AUDIT_OUTPUT:dir+"/ru-seo.json"};
  for(const qa of ["scripts/audit-ru-release.mjs","scripts/check-russian-blog.mjs","scripts/verify-sitemap.mjs","scripts/check-blog-discovery.mjs","scripts/audit-search-integration.mjs","scripts/audit-acquisition.mjs"]){
    try{execFileSync(process.execPath,[qa,base,...(qa.endsWith("audit-search-integration.mjs")?[dir+"/search-integration.json"]:qa.endsWith("audit-acquisition.mjs")?[dir+"/acquisition"]:[])],{stdio:"inherit",env:qaEnv});}
    catch(error){problems.push({qa,status:error.status});}
  }
  const summary={commit,pagesOpened:results.length,screenshots:results.filter(x=>x.screenshot).length,sitemapUrls:sitemap.length,httpLinksPassed:checked,applicationRoutesPassed:applicationChecks.length,problems};
  await writeFile(dir+"/results.json",JSON.stringify({summary,results,applicationChecks},null,2));
  await writeFile(dir+"/INDEX.md",["# ESHSIRE screenshot index", "", `Local build, commit ${commit}. The intake fixture uses synthetic data; these are not Vercel Preview screenshots. Product range captures include the whole section at the listed viewport width.`, "",
    "| Resolution | Language | Actual URL | File |","| --- | --- | --- | --- |",
    ...results.filter(r=>r.screenshot).map(r=>`| ${r.width}×${r.height} | ${r.locale} | \`${r.url}\` | [${r.name}](${r.screenshot}) |`),"","See results.json for URLs checked without screenshots, and any failures.",""].join("\n"));
  console.log(JSON.stringify(summary));
  assert.deepEqual(problems,[]);
} finally {
  await browser?.close();
  app.kill();
  await api.close();
}
