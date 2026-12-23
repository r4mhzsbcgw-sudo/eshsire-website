// Rendered checks for separately authored revisions. This is not semantic/indexing approval.
import assert from 'node:assert/strict';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {spawn,execFileSync} from 'node:child_process';
import {isBlogQueueEntryPublishable,beijingToday} from '../src/content/blog/publishing.ts';
import {publicBlogTime} from '../src/content/blog/editorial-hold.mjs';
import {russianReleasePlan} from '../src/content/blog/russian-daily-schedule.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const queue=JSON.parse(await readFile('content/blog/blogQueue.en.json','utf8')).entries;
const ru=JSON.parse(await readFile('content/blog/russian-daily.json','utf8'));
const records=[];
for(const file of (await readdir('content/blog/revisions')).filter(n=>/^en-.*\.json$/.test(n)))records.push(...JSON.parse(await readFile('content/blog/revisions/'+file,'utf8')));
const source=new Map(queue.map(p=>[p.slug,p]));
const factory=JSON.parse(await readFile('src/content/blog/factory-editorial.json','utf8'));
const held=records.filter(r=>!isBlogQueueEntryPublishable(source.get(r.slug),beijingToday())).map(r=>({locale:'en',slug:r.slug}));
const jobs=records.filter(r=>isBlogQueueEntryPublishable(source.get(r.slug),beijingToday())).map(r=>({locale:'en',slug:r.slug,answer:r.answer,caption:source.get(r.slug).featuredImage.caption,hero:source.get(r.slug).featuredImage.src,alt:source.get(r.slug).featuredImage.alt,figure:r.evidenceFigure,products:r.products,inline:source.get(r.slug).inlineImages??[]}));
// An independently scheduled factory edition supersedes the older queue text at
// the same historical URL. Test the actual edition rather than the old source.
for(const job of jobs){
  const edition=factory.find(r=>r.slug===job.slug&&r.date<=beijingToday());
  if(!edition)continue;
  Object.assign(job,{edition:'factory-editorial',answer:edition.editions.en.sections[0].paragraphs[0],hero:edition.hero,alt:edition.editions.en.alt,caption:undefined,figure:undefined,inline:[],products:['spc-flooring']});
}
const launch=JSON.parse(await readFile('content/blog/russian-daily-launch.json','utf8'));
const released=new Set(russianReleasePlan(ru,launch.approvedLaunchDate,publicBlogTime(Date.now()),false).filter(p=>p.released).map(p=>p.slug));
for(const r of JSON.parse(await readFile('content/blog/revisions/ru-paragraphs.json','utf8'))){
  const p=ru.find(p=>p.slot===r.slot);
  if(released.has(p.slug))jobs.push({locale:'ru',slug:p.slug,answer:r.paragraphs[0],caption:p.heroCaption,hero:p.heroImage,alt:p.imageAlt,products:r.products,figure:r.evidenceFigure});
  else held.push({locale:'ru',slug:p.slug});
}
const base='http://127.0.0.1:3199',dir='artifacts/editorial-browser-qa';
await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3199'],{stdio:'ignore',env:{...process.env,VERCEL_ENV:'development',RU_LEAD_ENTRY_APPROVED:'0',RU_ANALYTICS_APPROVED:'0'}});
let browser;const results=[],problems=[],heldResults=[],linkResults=new Map();
const checkLink=path=>{
  const url=new URL(path,base);url.hash='';
  if(url.origin!==base||!/^\/(en|ru)(\/|$)/.test(url.pathname))return;
  if(!linkResults.has(url.href))linkResults.set(url.href,(async()=>{
    const r=await fetch(url,{signal:AbortSignal.timeout(30000),redirect:'manual'});
    assert.equal(r.status,200,'Internal destination '+url.pathname+': '+r.status);
    return {url:url.href,status:r.status};
  })());
  return linkResults.get(url.href);
};
try{
  let ready=false;
  for(let i=0;i<80&&!ready;i++){try{ready=(await fetch(base+'/en')).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,250))}
  assert.ok(ready,'Isolated local production server unavailable');
  const sitemapResponse=await fetch(base+'/sitemap.xml');assert.equal(sitemapResponse.status,200);
  const sitemap=await sitemapResponse.text();
  for(const job of [...jobs,...held]){
    const path='/'+job.locale+'/blog/'+job.slug;
    const included=sitemap.includes('<loc>https://www.eshsire.com'+path+'</loc>');
    const isHeld=held.includes(job);
    const status=(await fetch(base+path,{redirect:'manual'})).status;
    const pass=isHeld?status===404&&!included:status===200&&included;
    const row={sha,path,status,included,expected:isHeld?'HELD':'PUBLIC',statusCheck:pass?'PASS':'FAIL'};
    heldResults.push(row);if(!pass)problems.push(row);
  }
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??(process.platform==='win32'?'msedge':undefined)});
  await Promise.all([[1440,900],[1366,768],[768,1024],[390,844]].map(async([width,height])=>{
    const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
    await ctx.route(/^https?:\/\//,r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
    const page=await ctx.newPage();page.setDefaultTimeout(15000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(const job of jobs){
      const path='/'+job.locale+'/blog/'+job.slug;
      const row={sha,language:job.locale,width,height,actualTestUrl:base+path,productionUrl:'https://www.eshsire.com'+path,environment:'LOCAL_PRODUCTION_BUILD_NOT_VERCEL',semanticAcceptance:'PENDING_FINAL_REVIEW'};
      try{
        errors.length=0;
        const r=await page.goto(base+path,{waitUntil:'networkidle'});assert.equal(r.status(),200);
        assert.equal(await page.locator('h1').count(),1);
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://www.eshsire.com'+path);
        const body=await page.locator('article').innerText();assert.ok(body.includes(job.answer),job.slug+': authored answer not rendered');
        if(job.locale==='ru')assert.equal(await page.locator('article').getByText('Email Us',{exact:true}).count(),0,'English email CTA on Russian article');
        const badge=page.locator('[data-article-product-badge]');if(await badge.count())assert.ok(!(await badge.textContent()).includes('*'),'Form-required marker on article category');
        const caption=page.locator('[data-editorial-image-caption]');
        if(job.caption)assert.equal(await caption.innerText(),job.caption);
        else assert.equal(await caption.count(),0,'Unexpected caption on current factory edition');
        const hero=page.locator('article img').first();await hero.scrollIntoViewIfNeeded();
        await hero.evaluate(img=>img.decode());
        assert.ok(await hero.evaluate(img=>img.naturalWidth>0&&img.complete));
        const loaded=new URL(await hero.getAttribute('src'),base);
        row.loadedHero=loaded.pathname==='/_next/image'?loaded.searchParams.get('url'):loaded.pathname;
        assert.equal(row.loadedHero,job.hero,'Actual rendered image differs from the individually reviewed assignment');
        assert.equal(await hero.getAttribute('alt'),job.alt);
        if(job.locale==='en'){
          const images=page.locator('article img');assert.equal(await images.count(),1+job.inline.length,'Do not silently inject unreviewed body images');
          for(let i=0;i<job.inline.length;i++){
            const img=images.nth(i+1),expected=job.inline[i];await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());
            const url=new URL(await img.getAttribute('src'),base);assert.equal(url.pathname==='/_next/image'?url.searchParams.get('url'):url.pathname,expected.src);
            assert.equal(await img.getAttribute('alt'),expected.alt);assert.ok(body.includes(expected.caption));
          }
        }
        if(job.figure){
          const figure=page.locator('[data-editorial-evidence-diagram]');assert.equal(await figure.count(),1);
          for(const text of [job.figure.title,job.figure.caption,...job.figure.steps.flatMap(s=>[s.label,s.detail])])assert.ok((await figure.innerText()).includes(text));
        }
        if(job.edition!=='factory-editorial')assert.ok(await page.locator('article table').count());
        else assert.ok(await page.locator('article .prose-invert > p').count()>=3,'Factory edition must contain substantive paragraphs');
        const links=await page.locator('article a[href]').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
        assert.ok(links.some(l=>l?.includes('/'+job.locale+'/contact?')&&l.includes('article='+job.slug)),job.slug+': attributed local quote link missing');
        const quotes=await page.locator('[data-article-procurement] a[href]').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
        const classified=quotes.map(h=>new URL(h,base)).filter(u=>u.pathname==='/'+job.locale+'/contact'&&u.searchParams.get('article')===job.slug).map(u=>u.searchParams.get('product'));
        assert.deepEqual([...new Set(classified)].sort(),[...job.products].sort(),job.slug+': incorrect procurement classification');
        for(const href of new Set(links))if(href?.startsWith('/'))await checkLink(href);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document horizontal overflow');
        assert.deepEqual(errors,[]);
        await page.evaluate(()=>scrollTo(0,0));
        row.screenshot=job.locale+'-'+job.slug+'-'+width+'.png';
        await page.screenshot({path:dir+'/'+row.screenshot,fullPage:true});row.status='PASS';
      }catch(e){row.status='FAIL';row.error=e.message;problems.push(row)}
      results.push(row);
    }
    await ctx.close();
  }));
}finally{
  await browser?.close();server.kill();
  const links=await Promise.allSettled([...linkResults.values()]);
  await writeFile(dir+'/results.json',JSON.stringify({sha,scope:'All revised articles checked for release eligibility; four viewports for public articles only; held content remains protected',articles:jobs.length,held:held.length,heldResults,results,links,problems},null,2));
}
console.log(JSON.stringify({sha,articles:jobs.length,checks:results.length,failures:problems.length,directory:dir}));
if(problems.length)process.exitCode=1;
