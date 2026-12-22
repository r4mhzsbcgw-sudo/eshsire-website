import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {migration} from './qa.mjs';
async function port(){const s=createServer().listen(0,'127.0.0.1');await once(s,'listening');const p=s.address().port;await new Promise(r=>s.close(r));return p;}
export async function exerciseHttp(pool,dbPort){
  await pool.query(migration);
  const ports=await Promise.all([port(),port()]);const safeEnv=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME)$/i.test(k)));
  const servers=ports.map(p=>spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(p)],{stdio:'ignore',env:{...safeEnv,VERCEL_ENV:'development',GLOBAL_INQUIRY_MODE:'durable',GLOBAL_INQUIRY_DURABLE_APPROVED:'1',GLOBAL_INQUIRY_SYNTHETIC:'1',GLOBAL_INQUIRY_DATABASE_URL:`postgres://synthetic@127.0.0.1:${dbPort}/eshsire_global_http`,GLOBAL_INQUIRY_DIGEST_KEY:'isolated-http-fixture-key-not-real',INQUIRY_WEBHOOK_URL:'http://127.0.0.1:1/no-real-delivery',RU_ANALYTICS_APPROVED:'0'}}));
  const submit=async (i,body,key)=>{const r=await fetch(`http://127.0.0.1:${ports[i]}/api/inquiries`,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(body)});return {status:r.status,json:await r.json()};};
  try{
    for(const p of ports){let ready=false;for(let i=0;i<80&&!ready;i++){try{ready=(await fetch(`http://127.0.0.1:${p}/en`)).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,250));}assert.ok(ready);}
    const body={name:'[TEST] Isolated QA',email:'qa@example.invalid',country:'QA',customerType:'distributor',productInterest:'pvc-ceiling',message:'Synthetic cross-instance receipt',locale:'en',sourcePage:'/en/wall-panels'};
    const key=randomUUID();const results=await Promise.all([submit(0,body,key),submit(1,body,key),submit(0,body,randomUUID()),submit(1,body,randomUUID())]);
    assert.equal(results.filter(r=>r.json.received===true).length,1);assert.equal(new Set(results.map(r=>r.json.id)).size,1);
    assert.ok(results.every(r=>r.status===200&&r.json.durable&&r.json.test&&!r.json.conversionEligible));
    assert.equal((await submit(1,{...body,productInterest:'lvt-flooring'},key)).status,409);
    assert.equal((await submit(1,{...body,productInterest:'lvt-flooring'},randomUUID())).json.received,true);
    assert.equal(Number((await pool.query('SELECT count(*) n FROM global_leads')).rows[0].n),2);
    assert.equal(Number((await pool.query('SELECT count(*) n FROM global_lead_outbox')).rows[0].n),0);
    console.log(JSON.stringify({twoNextInstances:true,firstReceipt:1,changedKeyConflict:true,stored:2,queued:0,realMail:false,conversion:0}));
  }finally{for(const s of servers)s.kill();}
}
