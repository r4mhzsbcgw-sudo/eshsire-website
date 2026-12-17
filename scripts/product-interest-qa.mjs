// Actual local browser -> Next API -> isolated acknowledged receiver. No real mail.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {spawn,execFileSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const interests=['spc-flooring','lvt-flooring','wall-panels','wpc-wall-panels','bamboo-wood-fiber-wall-panels','carbon-crystal-wall-panels','pvc-ceiling','uv-panels','accessories','mixed-container','oem'];
const locales=['en','zh','es','fr','ar','ru','de','it','he','id','ja','ko','pt','th','tr','vi'];
const base='http://127.0.0.1:3193',received=[],checks=[];
let acknowledge=true,sequence=0;
const receiver=createServer(async(req,res)=>{
  const parts=[];for await(const part of req)parts.push(part);
  const body=JSON.parse(Buffer.concat(parts).toString('utf8'));
  if(acknowledge)received.push(body);
  res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({success:acknowledge}));
});
receiver.listen(0,'127.0.0.1');await once(receiver,'listening');
const safeEnv=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME)$/i.test(k)));
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3193'],{stdio:'ignore',env:{...safeEnv,VERCEL_ENV:'development',RU_ANALYTICS_APPROVED:'0',RU_LEAD_ENTRY_APPROVED:'0',INQUIRY_WEBHOOK_URL:'http://127.0.0.1:'+receiver.address().port}});
let browser,completed=false;
try{
  let ready=false;for(let i=0;i<80&&!ready;i++){try{ready=(await fetch(base+'/en')).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,250))}assert.ok(ready);
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??(process.platform==='win32'?'msedge':undefined)});
  for(const locale of locales){
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await context.route(/^https?:\/\//,r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
    const page=await context.newPage();
    for(const product of interests){
      sequence++;await context.setExtraHTTPHeaders({'x-forwarded-for':'198.18.'+Math.floor(sequence/250)+'.'+(sequence%250+1)});
      await page.goto(base+'/'+locale+'/contact?product='+product);
      const form=page.locator('form[data-inquiry-form]'),select=form.locator('[name=productInterest]');
      assert.equal(await select.inputValue(),product);
      const label=await select.locator('option:checked').innerText();assert.ok(label.trim());assert.notEqual(label,product);
      for(const [key,value] of Object.entries({name:'Synthetic '+sequence,country:'QA',email:'category-'+sequence+'@example.invalid',message:'[TEST] isolated category '+sequence}))await form.locator('[name='+key+']').fill(value);
      await form.locator('[name=customerType]').selectOption('distributor');
      const deliveredProduct=product==='wall-panels'&&locale==='en'?'accessories':product;
      if(deliveredProduct!==product)await select.selectOption(deliveredProduct);
      const before=received.length;
      const response=page.waitForResponse(r=>r.url()===base+'/api/inquiries');await form.locator('button[type=submit]').click();
      const result=await response;assert.equal(result.status(),200);assert.equal((await result.json()).received,true);
      assert.equal(received.length,before+1);assert.equal(received.at(-1).productInterest,deliveredProduct);assert.equal(received.at(-1).sourcePage,'contact-page');assert.equal(received.at(-1).locale,locale);
      checks.push({locale,product,deliveredProduct,label,actualUrl:page.url(),sourcePage:'contact-page',status:'PASS'});
    }
    for(const [from,product] of [['wall-panels','pvc-ceiling'],['wall-panels','wpc-wall-panels'],['wall-panels','bamboo-wood-fiber-wall-panels'],['wall-panels','carbon-crystal-wall-panels'],['accessories','accessories'],['oem-service','oem'],['lvt-flooring','lvt-flooring'],['spc-flooring','spc-flooring']]){
      sequence++;await context.setExtraHTTPHeaders({'x-forwarded-for':'198.18.'+Math.floor(sequence/250)+'.'+(sequence%250+1)});
      await page.goto(base+'/'+locale+'/'+from);
      const anchor=page.locator('main a[href*="/contact?product='+product+'&"][href*="from='+from+'"]').first();
      const link=await anchor.getAttribute('href');assert.ok(link,locale+' '+from+' '+product+' missing source-aware CTA');
      await anchor.click();await page.waitForURL(url=>url.pathname==='/'+locale+'/contact');const form=page.locator('form[data-inquiry-form]');assert.equal(await form.locator('[name=productInterest]').inputValue(),product);
      for(const [key,value] of Object.entries({name:'Synthetic source '+sequence,country:'QA',email:'source-'+sequence+'@example.invalid',message:'[TEST] product page source '+sequence}))await form.locator('[name='+key+']').fill(value);
      await form.locator('[name=customerType]').selectOption('distributor');
      const response=page.waitForResponse(r=>r.url()===base+'/api/inquiries');await form.locator('button[type=submit]').click();assert.equal((await response).status(),200);
      assert.equal(received.at(-1).productInterest,product);assert.equal(received.at(-1).sourcePage,'/'+locale+'/'+from);
      checks.push({locale,product,from,actualUrl:page.url(),sourcePage:received.at(-1).sourcePage,status:'PASS'});
    }
    for(const query of ['', '?product=unsupported', '?product=pvc-ceiling&product=oem']){
      await page.goto(base+'/'+locale+'/contact'+query);assert.equal(await page.locator('[name=productInterest]').inputValue(),'');
    }
    await context.close();
    console.log(JSON.stringify({locale,checks:checks.length,received:received.length}));
  }
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await context.route(/^https?:\/\//,r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const page=await context.newPage();
  for(const slug of ['pvc-ceiling-panels-wholesale-guide','wall-panels-for-ceiling-applications']){
    sequence++;await context.setExtraHTTPHeaders({'x-forwarded-for':'198.19.'+Math.floor(sequence/250)+'.'+(sequence%250+1)});
    await page.goto(base+'/en/blog/'+slug);
    const anchor=page.locator('article a[href*="/contact?product=pvc-ceiling&article="]').first();const link=await anchor.getAttribute('href');assert.ok(link);
    await anchor.click();await page.waitForURL(url=>url.pathname==='/en/contact');const form=page.locator('form[data-inquiry-form]');assert.equal(await form.locator('[name=productInterest]').inputValue(),'pvc-ceiling');
    for(const [key,value] of Object.entries({name:'Synthetic article '+sequence,country:'QA',email:'article-'+sequence+'@example.invalid',message:'[TEST] product/source retry'}))await form.locator('[name='+key+']').fill(value);
    await form.locator('[name=customerType]').selectOption('distributor');
    const before=received.length;acknowledge=false;
    let response=page.waitForResponse(r=>r.url()===base+'/api/inquiries');await form.locator('button[type=submit]').click();assert.equal((await response).status(),503);assert.equal(received.length,before);
    assert.equal(await form.locator('[name=productInterest]').inputValue(),'pvc-ceiling');assert.equal(await form.locator('[name=message]').inputValue(),'[TEST] product/source retry');
    acknowledge=true;response=page.waitForResponse(r=>r.url()===base+'/api/inquiries');await form.locator('button[type=submit]').click();assert.equal((await response).status(),200);
    assert.equal(received.length,before+1);assert.equal(received.at(-1).productInterest,'pvc-ceiling');assert.equal(received.at(-1).sourcePage,'/en/blog/'+slug);
    checks.push({slug,sourcePage:received.at(-1).sourcePage,productInterest:'pvc-ceiling',failureRetry:true,status:'PASS'});
  }
  const future='panel-samples-for-a-backlit-reception-wall';
  for(const article of ['not-a-public-article',future]){
    await page.goto(base+'/en/contact?product=pvc-ceiling&article='+article);
    const form=page.locator('form[data-inquiry-form]');assert.equal(await form.locator('[name=productInterest]').inputValue(),'pvc-ceiling');
    sequence++;await context.setExtraHTTPHeaders({'x-forwarded-for':'198.19.'+Math.floor(sequence/250)+'.'+(sequence%250+1)});
    for(const [key,value] of Object.entries({name:'Synthetic invalid source '+sequence,country:'QA',email:'invalid-source-'+sequence+'@example.invalid',message:'[TEST] invalid article source '+sequence}))await form.locator('[name='+key+']').fill(value);
    await form.locator('[name=customerType]').selectOption('distributor');
    const response=page.waitForResponse(r=>r.url()===base+'/api/inquiries');await form.locator('button[type=submit]').click();assert.equal((await response).status(),200);assert.equal(received.at(-1).sourcePage,'contact-page');
    checks.push({article,untrustedSourceRejected:true,sourcePage:received.at(-1).sourcePage,status:'PASS'});
  }
  const duplicatePayload=received.at(-1),beforeDuplicate=received.length;
  const duplicate=await fetch(base+'/api/inquiries',{method:'POST',headers:{'content-type':'application/json','x-forwarded-for':'198.20.0.1'},body:JSON.stringify(duplicatePayload)});
  const duplicateResult=await duplicate.json();assert.equal(duplicate.status,200);assert.equal(duplicateResult.duplicate,true);assert.equal(received.length,beforeDuplicate);
  for(const productInterest of ['unsupported','', ['pvc-ceiling','oem']]){
    const before=received.length;const rejected=await fetch(base+'/api/inquiries',{method:'POST',headers:{'content-type':'application/json','x-forwarded-for':'198.20.0.2'},body:JSON.stringify({...duplicatePayload,productInterest})});
    assert.equal(rejected.status,400);assert.equal(received.length,before);
  }
  await context.close();
  assert.equal(checks.length,308);completed=true;
  console.log(JSON.stringify({sha,checks:checks.length,received:received.length,realEmailSent:false,crossInstanceExactlyOnce:'NOT_PROVEN'}));
}finally{
  await browser?.close();app.kill();receiver.close();await once(receiver,'close');
  await mkdir('artifacts/product-interest-qa',{recursive:true});await writeFile('artifacts/product-interest-qa/results.json',JSON.stringify({sha,completed,expectedChecks:308,environment:'ISOLATED_BROWSER_NEXT_API_HTTP_RECEIVER',checks,receivedCount:received.length,realEmailSent:false},null,2));
}
