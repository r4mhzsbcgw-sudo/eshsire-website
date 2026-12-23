// Complements editorial-browser-qa: every other sitemap article at all four widths.
// The ledger must belong to the currently built revision. No external requests.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {execFileSync,spawn} from 'node:child_process';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const ledger=JSON.parse(await readFile(process.argv[2],'utf8'));assert.equal(ledger.summary.sha,sha);
const queue=JSON.parse(await readFile('content/blog/blogQueue.en.json','utf8')).entries;
const ru=JSON.parse(await readFile('content/blog/russian-daily.json','utf8'));
const separate=new Set([...queue.map(p=>'/en/blog/'+p.slug),...ru.map(p=>'/ru/blog/'+p.slug)]);
const jobs=ledger.rows.filter(r=>r.type==='article'&&!separate.has(new URL(r.url).pathname));
const base='http://127.0.0.1:3196',dir=process.argv[3]??'artifacts/remaining-article-visuals';
await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3196'],{stdio:'ignore',env:{...process.env,VERCEL_ENV:'development',RU_LEAD_ENTRY_APPROVED:'0',RU_ANALYTICS_APPROVED:'0'}});
let browser;const results=[];
try{
  let ready=false;for(let i=0;i<80&&!ready;i++){try{ready=(await fetch(base+'/en')).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,250));}assert.ok(ready);
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??(process.platform==='win32'?'msedge':undefined)});
  await Promise.all([[1440,900],[1366,768],[768,1024],[390,844]].map(async([width,height])=>{
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
    await context.route(/^https?:\/\//,r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
    const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(const job of jobs){
      const path=new URL(job.url).pathname,row={sha,language:job.locale,width,height,actualTestUrl:base+path,productionUrl:job.url,environment:'LOCAL_PRODUCTION_BUILD_NOT_VERCEL'};
      try{
        errors.length=0;assert.equal((await page.goto(base+path,{waitUntil:'networkidle'})).status(),200);
        assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),job.url);
        assert.equal(await page.locator('html').getAttribute('lang'),job.documentLanguage);assert.equal(job.documentLanguage.split('-')[0],job.locale);
        const images=page.locator('article img');assert.ok(await images.count()>0);row.images=[];
        for(let i=0;i<await images.count();i++){
          const image=images.nth(i);await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());
          assert.ok(await image.evaluate(el=>el.complete&&el.naturalWidth>0));const alt=await image.getAttribute('alt');assert.ok(alt?.trim());
          const src=new URL(await image.getAttribute('src'),base);row.images.push({alt,src:src.pathname==='/_next/image'?src.searchParams.get('url'):src.pathname});
        }
        assert.ok(await page.locator('article a[href*="article="]').count());
        if(job.locale!=='en'){
          assert.equal(await page.locator('article').getByText('Email Us',{exact:true}).count(),0,'English email CTA on a native article');
          assert.equal(await page.locator('article').getByText('Website: eshsire.com · Email: jason@eshsiregroup.com',{exact:true}).count(),0,'English fallback CTA description');
        }
        const badge=page.locator('[data-article-product-badge]');if(await badge.count())assert.ok(!(await badge.textContent()).includes('*'),'Form-required marker on article category');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document horizontal overflow');
        assert.deepEqual(errors,[]);await page.evaluate(()=>scrollTo(0,0));
        row.screenshot=path.slice(1).replaceAll('/','-')+'-'+width+'.png';await page.screenshot({path:dir+'/'+row.screenshot,fullPage:true});row.status='PASS';
      }catch(error){row.status='FAIL';row.error=error.message;}
      results.push(row);
    }
    await context.close();
  }));
}finally{await browser?.close();server.kill();await writeFile(dir+'/results.json',JSON.stringify({sha,articles:jobs.length,scope:'Public sitemap articles not covered by the English and Russian queue check; image load, alt, layout and quote route, not semantic photo approval',results,failures:results.filter(r=>r.status==='FAIL')},null,2));}
const failures=results.filter(r=>r.status==='FAIL');console.log(JSON.stringify({sha,articles:jobs.length,checks:results.length,failures:failures.length,dir}));if(failures.length)process.exitCode=1;
