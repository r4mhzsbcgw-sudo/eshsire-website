// Focused, local-only test. No live requests, submissions, or analytics.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {continuationEntries as entries} from '../src/content/blog/editorial-continuation.mjs';
import {readBlogArchives} from './lib/blog-archives.mjs';
const base='http://127.0.0.1:3198',out='artifacts/continuation-qa';
mkdirSync(out,{recursive:true});
const env=Object.fromEntries(Object.entries(process.env).filter(([n])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME)$/i.test(n)));
const server=(mode,port,extra={})=>spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{stdio:'inherit',env:{...env,NEXT_TELEMETRY_DISABLED:'1',VERCEL_ENV:mode,...extra}});
const wait=async url=>{for(let i=0;i<100;i++){try{if((await fetch(url+'/en')).ok)return}catch{}await new Promise(r=>setTimeout(r,300))}throw Error('Server failed to start')};
const route=r=>'/'+r.locale+'/blog/'+r.slug;
const canonical=r=>'https://www.eshsire.com'+route(r);
const previewUrl=(path,stamp)=>{const url=new URL(path,base);url.searchParams.set('ruBlogAt',stamp);return url.href};
const stamp=(ms)=>new Date(ms).toISOString().replace('.000Z','Z');
const first=Date.parse(entries[0].proposedPublishAt);
const lastEn=Date.parse(entries.at(-3).proposedPublishAt);
const lastRu=Date.parse(entries.at(-1).proposedPublishAt);
const records=[];
let child=server('preview',3198),browser;
try{
  await wait(base);
  const stages=[first-1000,first,Date.parse(entries[2].proposedPublishAt)-1000,Date.parse(entries[2].proposedPublishAt),lastEn-1000,lastEn,lastRu-1000,lastRu];
  for(const now of stages){
    const at=stamp(now);
    const request=path=>fetch(previewUrl(path,at),{cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(60000)});
    const read=async path=>{const res=await request(path);assert.equal(res.status,200,path);assert.match(res.headers.get('x-robots-tag')??'',/noindex/i);return res.text()};
    const xml=await read('/sitemap.xml');
    const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
    assert.equal(new Set(urls).size,urls.length,'duplicate sitemap URL');
    const metadata=new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m=>[m[1],m[2]]));
    const archives=Object.fromEntries(await Promise.all(['en','ru'].map(async l=>[l,(await readBlogArchives(l,read)).articles])));
    for(const r of entries){
      const due=Date.parse(r.proposedPublishAt)<=now;
      assert.equal(urls.includes(canonical(r)),due,at+' sitemap '+r.slug);
      assert.equal(archives[r.locale].has(route(r)),due,at+' archive '+r.slug);
      if(due)assert.equal(Date.parse(metadata.get(canonical(r))),Date.parse(r.proposedPublishAt),r.slug+' lastmod');
    }
    for(const r of [...entries.slice(0,3),...entries.slice(-3)]){
      const res=await request(route(r));
      assert.equal(res.status,Date.parse(r.proposedPublishAt)<=now?200:404,at+' '+r.slug);
      await res.body?.cancel();
    }
    records.push({stage:at,published:entries.filter(r=>Date.parse(r.proposedPublishAt)<=now).length,sitemap:urls.length});
    console.log(at+': archive, sitemap, noindex, detail release boundary PASS');
  }
  browser=await chromium.launch({headless:true});
  const final=stamp(lastRu);
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base&&r.request().method()==='GET'?r.continue():r.abort());
  const visual=new Set([entries[0].slug,entries[1].slug,entries[2].slug,entries.at(-1).slug,entries.find(r=>r.products.includes('pvc-ceiling')).slug]);
  const queue=[...entries];
  const articleResults=[];
  const normalized=s=>s.replace(/\s+/g,' ').trim();
  await Promise.all(Array.from({length:3},async()=>{
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(let r;(r=queue.shift());){
      errors.length=0;
      const res=await page.goto(previewUrl(route(r),final),{waitUntil:'domcontentloaded',timeout:60000});
      assert.equal(res.status(),200,r.slug);
      await page.locator('article h1').waitFor();
      await page.waitForFunction(()=>!!document.querySelector('link[rel=canonical]'));
      assert.equal(await page.locator('article h1').innerText(),r.title,r.slug);
      assert.equal(await page.title(),r.metaTitle,r.slug+' SEO title');
      assert.equal(await page.locator('meta[name=description]').getAttribute('content'),r.description,r.slug+' description');
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),canonical(r),r.slug+' canonical');
      assert.equal(await page.locator('link[rel=alternate][hreflang]').count(),0,r.slug+' no invented translations');
      assert.match(await page.locator('html').getAttribute('lang'),new RegExp('^'+r.locale+'(?:-|$)'));
      assert.match(res.headers()['x-robots-tag']??'',/noindex/i);
      const article=page.locator('article');
      assert((await article.innerText()).includes(r.date),r.slug+' published local day');
      const image=article.locator('img').first();
      assert.equal(await image.getAttribute('alt'),r.alt,r.slug+' image alt');
      await image.scrollIntoViewIfNeeded();
      await page.waitForFunction(alt=>[...document.images].some(i=>i.alt===alt&&i.complete&&i.naturalWidth>0),r.alt,{timeout:30000});
      assert.equal(await article.locator('[data-editorial-image-caption]').innerText(),r.caption,r.slug+' caption');
      const links=await article.locator('a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
      for(const l of r.links){assert(links.includes(l.path),r.slug+' product link '+l.path);assert(links.includes(l.quote),r.slug+' quote '+l.quote)}
      // Verify all approved visible prose and worksheet cells survived conversion.
      const rendered=normalized(await article.innerText());
      for(const line of r.body.split('\n')){
        if(!line.trim()||/^\|[\s:|-]+\|$/.test(line))continue;
        const visible=line.replace(/^### /,'').replaceAll('**','').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1');
        const chunks=visible.startsWith('|')?visible.slice(1,-1).split('|'):[visible];
        for(const chunk of chunks){const t=normalized(chunk);if(t)assert(rendered.includes(t),r.slug+' missing approved text: '+t.slice(0,80))}
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false,r.slug+' desktop overflow');
      assert.deepEqual(errors,[],r.slug+' JS errors');
      if(visual.has(r.slug)){
        await page.screenshot({path:out+'/'+r.slug+'-1440.png',fullPage:true,animations:'disabled'});
        await page.setViewportSize({width:390,height:844});
        await page.waitForTimeout(300);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false,r.slug+' mobile overflow');
        await page.screenshot({path:out+'/'+r.slug+'-390.png',fullPage:true,animations:'disabled'});
        await page.setViewportSize({width:1440,height:900});
      }
      articleResults.push({slug:r.slug,locale:r.locale,products:r.products.length,canonical:canonical(r),status:200});
    }
    await page.close();
  }));
  // Verify actual form choices without any POST; future article attribution
  // remains on the real clock for Contact, so never simulate an actual receipt.
  const contact=await context.newPage();
  for(const product of new Set(entries.flatMap(r=>r.products))){
    const r=entries.find(r=>r.products.includes(product));
    const l=r.links.find(l=>l.product===product);
    const res=await contact.goto(new URL(l.quote,base).href,{waitUntil:'domcontentloaded'});
    assert.equal(res.status(),200,product);
    assert.equal(await contact.locator('#quote-form select[name=productInterest]').inputValue(),product);
  }
  await context.close();
  await browser.close();browser=null;
  writeFileSync(out+'/release-ledger.json',JSON.stringify({stages:records,articles:articleResults.sort((a,b)=>a.slug.localeCompare(b.slug))},null,2));
  console.log('All 90 articles: rendered approved content, image, SEO, product and inquiry links PASS');
  // Simulated time may never change production or mirror visibility.
  child.kill();child=server('production',3199);
  const real='http://127.0.0.1:3199';await wait(real);
  for(const r of [entries[0],entries[2],entries.at(-1)]){
    const expected=Date.parse(r.proposedPublishAt)<=Date.now()?200:404;
    for(const s of ['2026-01-01T00:00:00Z','2027-12-31T23:59:59Z']){
      const response=await fetch(real+route(r)+'?ruBlogAt='+s,{headers:{'x-eshsire-ru-blog-review-time':s},redirect:'manual'});
      assert.equal(response.status,expected,r.slug+' production time isolation');await response.body?.cancel();
    }
  }
  child.kill();child=server('ru-locked',3200,{ESHSIRE_RU_MIRROR:'1'});
  const mirror='http://127.0.0.1:3200';await wait(mirror);
  const page=await fetch(mirror+'/ru/blog?ruBlogAt='+final);
  assert.equal(page.status,200);assert.match(page.headers.get('x-robots-tag')??'',/noindex/i);
  const locked=await fetch(mirror+'/ru/contact');
  assert((await locked.text()).includes('data-ru-intake-closed'),'mirror form must remain locked');
  console.log('Production clock isolation and mirror noindex + locked form PASS');
} finally {if(browser)await browser.close();child.kill()}
