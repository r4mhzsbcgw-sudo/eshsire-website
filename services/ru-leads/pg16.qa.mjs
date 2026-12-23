import assert from "node:assert/strict";
import {execFileSync,spawn} from "node:child_process";
import {mkdtemp} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createServer} from "node:net";
import {once} from "node:events";
import {randomUUID} from "node:crypto";
import pg from "pg";
import {cleanupQuota,drain,queueHealth,saveLead,sendNext,validate} from "./core.mjs";
import {migrate,synthetic} from "./test.mjs";

// Isolated cluster only. No production DSN or credential is read.
const dir=await mkdtemp(join(tmpdir(),"eshsire-pg16-"));
const docker=process.argv.includes("--docker");
const bin=process.env.RU_PG16_BIN;
if(!docker&&!bin) throw Error("Use --docker or set RU_PG16_BIN for an explicitly local native QA run");
const portProbe=createServer().listen(0,"127.0.0.1");
await once(portProbe,"listening");
const port=portProbe.address().port;
await new Promise(r=>portProbe.close(r));
const container="eshsire-qa-"+randomUUID().slice(0,12);
const username="synthetic";
const db="eshsire_synthetic";
const data=join(dir,"data");
const pathTo=name=>join(bin,name+(process.platform==="win32"?".exe":""));
const exec=(file,args,opts={})=>execFileSync(file,args,{maxBuffer:4*1024*1024,...opts});
let instance,started=false,pool,restored;
try{
  if(docker) {
    exec("docker",["run","--rm","-d","--name",container,"-e","POSTGRES_HOST_AUTH_METHOD=trust","-e","POSTGRES_USER="+username,"-e","POSTGRES_DB="+db,"-p","127.0.0.1:"+port+":5432","postgres:16-alpine"]);
    started=true;
  } else {
    exec(pathTo("initdb"),["-D",data,"-U",username,"--auth=trust","--encoding=UTF8","--locale=C"],{timeout:45000});
    instance=spawn(pathTo("postgres"),["-D",data,"-h","127.0.0.1","-p",String(port)],{stdio:"ignore",windowsHide:true});
    instance.on("error",()=>{});
  }
  pool=new pg.Pool({host:"127.0.0.1",port,user:username,database:"postgres",max:12,connectionTimeoutMillis:1000});
  let ready=false;
  for(let i=0;i<70;i++){
    try{await pool.query("SELECT 1");ready=true;break}catch{}
    await new Promise(r=>setTimeout(r,400));
  }
  assert.ok(ready,"PostgreSQL 16 did not start");
  const version=(await pool.query("SHOW server_version_num")).rows[0].server_version_num;
  assert.match(version,/^16\d{4}$/);
  if(!docker) await pool.query("CREATE DATABASE eshsire_synthetic");
  await pool.query("CREATE DATABASE eshsire_restored");
  if(process.argv.includes("--global-receipt"))await pool.query("CREATE DATABASE global_receipt_qa");
  await pool.end();
  const options={host:"127.0.0.1",port,user:username,max:12,connectionTimeoutMillis:3000};
  pool=new pg.Pool({...options,database:db});
  await pool.query(migrate);
  const cfg={test:true,notice:"synthetic",basis:"synthetic",digestKey:"qa-only"};
  const lead=validate(synthetic,cfg);
  const key=randomUUID();
  const results=await Promise.all(Array.from({length:12},()=>saveLead(pool,cfg,key,lead)));
  assert.ok(pool.totalCount>1);
  assert.equal(results.filter(x=>x.firstReceipt).length,1);
  assert.equal(new Set(results.map(x=>x.id)).size,1);
  assert.equal(await saveLead(pool,cfg,key,validate({...synthetic,quantity:"changed"},cfg)),null);
  const locked=results[0].id;
  for(let i=0;i<8;i++) await saveLead(pool,cfg,randomUUID(),lead);
  const blocker=await pool.connect();
  const sent=[];
  try {
    await blocker.query("BEGIN");
    await blocker.query("SELECT 1 FROM notification_outbox WHERE inquiry_id=$1 FOR UPDATE",[locked]);
    const send=async x=>{await new Promise(r=>setTimeout(r,20));sent.push(x.inquiry_id)};
    await Promise.all([drain(pool,send,12),drain(pool,send,12),drain(pool,send,12)]);
    assert.equal(sent.length,8);assert.equal(new Set(sent).size,8);assert.ok(!sent.includes(locked));
  } finally {await blocker.query("ROLLBACK");blocker.release();}
  assert.equal(await sendNext(pool,async x=>assert.equal(x.inquiry_id,locked)),"sent");
  assert.deepEqual(await queueHealth(pool),{dead:0,due:0});
  const now=new Date("2026-01-01T02:13:00Z");
  await pool.query("INSERT INTO intake_quota VALUES ('old','2026-01-01T00:00:00Z',1),('active','2026-01-01T02:10:00Z',1)");
  await assert.rejects(cleanupQuota(pool,undefined,now));
  assert.equal(await cleanupQuota(pool,1,now),1);
  assert.equal((await pool.query("SELECT bucket FROM intake_quota")).rows[0].bucket,"active");
  // The global receipt ledger uses its own database; never mix the two schemas.
  if(process.argv.includes("--global-receipt")){
    const isolatedEnv=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP|USERPROFILE|HOME)$/i.test(k)));
    execFileSync(process.execPath,["scripts/global-receipt-ledger.qa.mjs"],{stdio:"inherit",env:{...isolatedEnv,QA_DATABASE_URL:`postgres://${username}@127.0.0.1:${port}/global_receipt_qa`}});
    const global=new pg.Pool({...options,database:"global_receipt_qa"});try{
      assert.equal((await global.query("SELECT to_regclass('public.leads') AS ru, to_regclass('public.global_leads') AS full_body")).rows[0].ru,null);
      assert.equal((await global.query("SELECT to_regclass('public.global_leads') AS full_body")).rows[0].full_body,null);
      assert.equal((await pool.query("SELECT to_regclass('public.global_inquiry_receipts') AS global")).rows[0].global,null);
      console.log(JSON.stringify({separateGlobalAndRussianDatabases:true,fullBodyTableAbsent:true}));
    }finally{await global.end();}
  }
  const backup=join(dir,"synthetic.dump");
  if(docker){
    const dump=exec("docker",["exec",container,"pg_dump","-U",username,"-Fc",db]);
    exec("docker",["exec","-i",container,"pg_restore","--exit-on-error","-U",username,"-d","eshsire_restored"],{input:dump});
  } else {
    const flags=["-h","127.0.0.1","-p",String(port),"-U",username];
    exec(pathTo("pg_dump"),[...flags,"-Fc","-f",backup,db]);
    exec(pathTo("pg_restore"),[...flags,"--exit-on-error","-d","eshsire_restored",backup]);
  }
  restored=new pg.Pool({...options,database:"eshsire_restored"});
  assert.equal((await restored.query("SELECT count(*)::int n FROM leads")).rows[0].n,9);
  assert.equal((await restored.query("SELECT count(*)::int n FROM notification_outbox WHERE status='sent'")).rows[0].n,9);
  console.log(JSON.stringify({mode:docker?"Docker":"native",postgres:version,poolConnections:pool.totalCount,firstReceipts:1,changedDuplicate:"conflict",workers:3,restoredLeads:9,quotaCleanup:true}));
}finally {
  if(restored) await restored.end();
  if(pool) await pool.end();
  if(started) exec("docker",["stop",container],{timeout:20000});
  if(instance?.pid) {
    try{exec(pathTo("pg_ctl"),["-D",data,"-m","fast","-w","stop"],{timeout:15000});}
    catch { instance.kill(); }
  }
}
