// Exercise the actual local Next API -> HTTP receiver. No mail credentials, no real customers.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
let mode="success",attempts=0;
const received=[];
const receiver=createServer(async(req,res)=>{
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const body=JSON.parse(Buffer.concat(chunks).toString("utf8"));
  attempts++;
  await new Promise(r=>setTimeout(r,80));
  if(mode==="success")received.push(body);
  res.writeHead(200,{"content-type":"application/json"});
  res.end(JSON.stringify({success:mode==="success"}));
});
receiver.listen(0,"127.0.0.1");await once(receiver,"listening");
const safeEnv=Object.fromEntries(Object.entries(process.env).filter(([key])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME)$/i.test(key)));
const base="http://127.0.0.1:3195";
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3195"],{
  stdio:"ignore",env:{...safeEnv,VERCEL_ENV:"development",RU_ANALYTICS_APPROVED:"0",RU_LEAD_ENTRY_APPROVED:"0",RESEND_API_KEY:"",INQUIRY_FROM_EMAIL:"",INQUIRY_WEBHOOK_URL:"http://127.0.0.1:"+receiver.address().port},
});
const payload={name:"Synthetic QA",email:"qa@example.invalid",country:"QA",customerType:"distributor",productInterest:"lvt-flooring",message:"[TEST] local receiver only",sourcePage:"/en/blog/hotel-office-flooring-spc-lvt-factory-selection",locale:"en"};
const submit=async body=>{
  const r=await fetch(base+"/api/inquiries",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  return {status:r.status,body:await r.json()};
};
try{
  for(let i=0;i<50;i++){try{if((await fetch(base+"/en")).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
  const before=attempts;
  assert.equal((await submit({...payload,email:""})).status,400);
  const trap=await submit({...payload,website:"trap"});assert.equal(trap.body.received,false);
  assert.equal(attempts,before);
  mode="failure";
  const failed=await submit(payload);assert.equal(failed.status,503);assert.equal(failed.body.received,undefined);
  mode="success";
  const concurrent=await Promise.all([submit(payload),submit(payload)]);
  assert.equal(concurrent.filter(r=>r.body.received===true).length,1);
  assert.equal(received.length,1);
  const duplicate=await submit(payload);
  assert.equal(duplicate.body.duplicate,true);assert.equal(duplicate.body.received,false);
  assert.equal(duplicate.body.id,concurrent.find(r=>r.body.received===true).body.id);
  assert.equal(received.length,1);
  assert.equal(received[0].sourcePage,payload.sourcePage);assert.equal(received[0].email,payload.email);
  const different=await submit({...payload,productInterest:"wall-panels"});
  assert.equal(different.body.received,true);assert.equal(received.length,2);
  console.log(JSON.stringify({environment:"LOCAL_NEXT_WITH_SYNTHETIC_HTTP_RECEIVER",validation:true,honeypot:true,failedAcknowledgement503:true,retry:true,concurrentFirstReceipt:1,duplicateOriginalReceiptId:true,changedProductNotDiscarded:true,sourceAndReplyContactReceived:true,realEmailSent:false,crossInstanceExactlyOnce:"NOT_PROVEN"}));
}finally{server.kill();receiver.close();await once(receiver,"close")}
