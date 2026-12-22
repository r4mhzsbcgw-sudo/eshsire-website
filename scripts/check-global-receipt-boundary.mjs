// No production credentials or actual mail. Verify the built production route does
// not fall back to Marketplace owner DSN or local delivery when its scoped DSN is absent.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
const base="http://127.0.0.1:3196";
const safe=Object.fromEntries(Object.entries(process.env).filter(([key])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME)$/i.test(key)));
const secret="qa-only-cron-secret-"+"x".repeat(32);
for(const mirror of [false,true]){
  const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3196"],{stdio:"ignore",env:{...safe,VERCEL_ENV:"production",ESHSIRE_RU_MIRROR:mirror?"1":"0",CRON_SECRET:secret,DATABASE_URL:"postgres://fixture@127.0.0.1:1/forbidden_owner_dsn",GLOBAL_INQUIRY_HMAC_KEY:"x".repeat(32),RESEND_API_KEY:"qa-not-real",INQUIRY_FROM_EMAIL:"qa@example.invalid",RU_ANALYTICS_APPROVED:"0"}});
  try{
    let ready=false;for(let i=0;i<60&&!ready;i++){try{ready=(await fetch(base+"/ru")).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,250));}assert.ok(ready);
    const payload={name:"[TEST] Boundary",email:"qa@example.invalid",country:"QA",customerType:"distributor",productInterest:"lvt-flooring",message:"[TEST] No real delivery",locale:"en",sourcePage:"contact-page"};
    const result=await fetch(base+"/api/inquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    assert.equal(result.status,503);assert.equal((await result.json()).ok,false);
    assert.equal((await fetch(base+"/api/inquiries/maintenance")).status,404);
    assert.equal((await fetch(base+"/api/inquiries/maintenance",{headers:{Authorization:"Bearer "+secret}})).status,mirror?404:503);
    assert.equal((await fetch(base+"/api/release")).status,404);
  }finally{child.kill();await once(child,"exit");}
}
console.log("Global production scoped-DSN fail closed, maintenance auth and locked mirror isolation passed; no provider network");
