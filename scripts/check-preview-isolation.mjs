// Runs the built application with no external endpoints, even when invoked on a developer machine.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
const base="http://127.0.0.1:3197";
const env=Object.fromEntries(Object.entries(process.env).filter(([name])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME)$/i.test(name)));
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3197"],{stdio:"ignore",env:{...env,VERCEL_ENV:"preview",RU_ANALYTICS_APPROVED:"1",RU_LEAD_ENTRY_APPROVED:"1",CRON_SECRET:"x".repeat(32),GLOBAL_INQUIRY_DATABASE_URL:"postgres://qa@127.0.0.1:1/global_receipt_qa",GLOBAL_INQUIRY_HMAC_KEY:"x".repeat(32)}});
try {
  let ready=false;
  for(let i=0;i<50&&!ready;i++){
    try{ready=(await fetch(base+"/ru")).ok}catch{}
    if(!ready) await new Promise(resolve=>setTimeout(resolve,250));
  }
  assert.ok(ready,"Preview-mode local server did not start");
  for(const path of ["/en","/ru","/ru/contact","/sitemap.xml"]){
    const res=await fetch(base+path); assert.equal(res.status,200);
    assert.match(res.headers.get("x-robots-tag")??"",/noindex/);
    const text=await res.text();
    assert.doesNotMatch(text,/<script\b[^>]*src="https:\/\/(?:www\.googletagmanager\.com|mc\.yandex\.ru)/i);
    if(path.startsWith("/ru")) assert.match(text,/Разрешить аналитику/);
    else assert.doesNotMatch(text,/Разрешить аналитику/);
  }
  const blocked=await fetch(base+"/api/inquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
  assert.equal(blocked.status,503);
  assert.deepEqual(await blocked.json(),{ok:false,userMessage:"delivery_failed"});
  assert.equal((await fetch(base+"/api/inquiries/maintenance",{headers:{Authorization:"Bearer "+"x".repeat(32)}})).status,404);
  console.log("Preview isolation: noindex, no analytics, inquiry refused before processing");
} finally {child.kill()}
