import {test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {exercise,migration} from './qa.mjs';
test('PGlite isolated global receipt and outbox logic',async()=>{
  const db=new PGlite();let queue=Promise.resolve();
  const pool={async connect(){let unlock;const prior=queue;queue=new Promise(r=>{unlock=r});await prior;return {async query(...args){if(args[0]===migration){await db.exec(migration);return {rows:[]};}const r=await db.query(...args);return {...r,rowCount:r.affectedRows??r.rows.length};},release:unlock};},async query(...args){const c=await pool.connect();try{return await c.query(...args);}finally{c.release();}}};
  try{await exercise(pool);}finally{await db.close();}
});
