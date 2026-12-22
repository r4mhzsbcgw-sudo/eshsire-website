import pg from 'pg';
let pool;
export function globalPool(){
  const e=process.env;
  if(e.ESHSIRE_RU_MIRROR==='1'||e.VERCEL_ENV==='ru-locked'||e.VERCEL_ENV==='preview')throw Error('global_store_closed');
  if(e.GLOBAL_INQUIRY_MODE!=='durable'||e.GLOBAL_INQUIRY_DURABLE_APPROVED!=='1')throw Error('global_store_unapproved');
  const url=new URL(e.GLOBAL_INQUIRY_DATABASE_URL??'');
  if(!['postgres:','postgresql:'].includes(url.protocol)||url.search||!url.username||!url.pathname.slice(1))throw Error('invalid_global_database');
  const synthetic=e.GLOBAL_INQUIRY_SYNTHETIC==='1';
  if(synthetic&&(e.VERCEL_ENV==='production'||!['localhost','127.0.0.1','postgres'].includes(url.hostname)))throw Error('invalid_synthetic_database');
  if(!synthetic&&(!e.GLOBAL_INQUIRY_DATABASE_CA||e.VERCEL_ENV!=='production'))throw Error('global_database_tls_required');
  if(!synthetic&&(e.GLOBAL_INQUIRY_WORKER_APPROVED!=='1'||(e.GLOBAL_INQUIRY_WORKER_SECRET??'').length<32||!Number.isSafeInteger(Number(e.GLOBAL_INQUIRY_BACKLOG_ALERT_COUNT))||Number(e.GLOBAL_INQUIRY_BACKLOG_ALERT_COUNT)<1))throw Error('global_delivery_operator_required');
  if(!e.GLOBAL_INQUIRY_DIGEST_KEY||e.GLOBAL_INQUIRY_DIGEST_KEY.length<32)throw Error('global_digest_key_required');
  if(!pool){pool=new pg.Pool({connectionString:url.href,max:3,connectionTimeoutMillis:3000,ssl:synthetic?false:{rejectUnauthorized:true,ca:e.GLOBAL_INQUIRY_DATABASE_CA}});pool.on('error',()=>console.error('global_lead_pool_error'));}
  return pool;
}
